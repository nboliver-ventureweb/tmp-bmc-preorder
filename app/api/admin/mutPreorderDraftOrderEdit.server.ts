import { formatISO9075 } from 'date-fns';
import { type AdminApiContextWithoutRest } from 'node_modules/@shopify/shopify-app-remix/dist/ts/server/clients';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from 'app/lib/httpUtils.server';
import {
  type DraftOrderActionType,
  type ApiResponseStatus,
} from 'app/lib/constants';
import {
  type PreorederDraftOrderUpdateMutation,
  type PreorederDraftOrderCreateMutation,
} from 'app/types/admin.generated';
import {
  type DraftOrder,
  type DraftOrderInput,
  type DraftOrderLineItemInput,
} from 'app/types/admin.types.d';
import { type DraftPreOrderType } from 'app/lib/draftOrders';
import { type DraftOrderTagUpdateAction } from 'app/lib/preOrderTags';
import {
  getKeyValueErrorFromUserErrors,
  NullDataError,
  type ErrorMessageType,
} from 'app/lib/errors';

type QueryParams =
  | {
      id: string;
      input: DraftOrderInput;
    }
  | { input: DraftOrderInput };

type EditDraftOrderRequestParams = {
  query:
    | typeof PREORDER_CREATE_DRAFT_ORDER
    | typeof PREORDER_UPDATE_DRAFT_ORDER;
  variables: QueryParams;
};

type EditDraftOrderRequestType = (
  draftPreOrder: DraftPreOrderType,
) => EditDraftOrderRequestParams;

type DraftPreOrderInputParams = (
  draftPreOrder: DraftPreOrderType,
) => QueryParams;

type SaveDraftPreOrderType = {
  status: ApiResponseStatus;
  items: Record<string, DraftPreOrderType>;
};

type SaveDraftPreOrderResponseType =
  | SaveDraftPreOrderType
  | ApiErrorResponseType;

const PREORDER_CREATE_DRAFT_ORDER = /* GraphQL */ `
  #graphql
  mutation preorederDraftOrderCreate($input: DraftOrderInput!) {
    draftOrderCreate(input: $input) {
      draftOrder {
        id
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const PREORDER_UPDATE_DRAFT_ORDER = /* GraphQL */ `
  #graphql
  mutation preorederDraftOrderUpdate($id: ID!, $input: DraftOrderInput!) {
    draftOrderUpdate(id: $id, input: $input) {
      draftOrder {
        id
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const getLineItemParams = (
  draftPreOrder: DraftPreOrderType,
): Array<DraftOrderLineItemInput> =>
  draftPreOrder.preOrder.items.map(({ variantId, qty, requestedDate }) => ({
    variantId,
    quantity: qty,
    customAttributes: [
      {
        key: 'Requested Date',
        value: formatISO9075(requestedDate),
      },
    ],
  }));

const preOrderCreateDraftParams: DraftPreOrderInputParams = (
  draftPreOrder: DraftPreOrderType,
) => ({
  input: {
    purchasingEntity: {
      customerId: draftPreOrder.preOrder.customer.id,
    },
    tags: [draftPreOrder.preOrder.orderTag],
    lineItems: getLineItemParams(draftPreOrder),
  },
});

const preOrderUpdateDraftParams: DraftPreOrderInputParams = (
  draftPreOrder: DraftPreOrderType,
) => ({
  id: (draftPreOrder as DraftOrderTagUpdateAction).draftOrderId,
  input: {
    lineItems: getLineItemParams(draftPreOrder),
  },
});

const getDraftOrderMutationResult = (
  errMsgCtx: ErrorMessageType,
  mutData:
    | PreorederDraftOrderCreateMutation
    | PreorederDraftOrderUpdateMutation,
) => {
  let pResult = null;
  if ('draftOrderCreate' in mutData) {
    pResult = mutData.draftOrderCreate;
  } else if ('draftOrderUpdate' in mutData) {
    pResult = mutData.draftOrderUpdate;
  }

  if (!pResult?.draftOrder && !pResult?.userErrors) {
    return new NullDataError(errMsgCtx());
  }

  if (!pResult?.draftOrder && pResult.userErrors) {
    return getKeyValueErrorFromUserErrors(errMsgCtx, pResult.userErrors);
  }

  return pResult.draftOrder as NonNullable<Pick<DraftOrder, 'id'>>;
};

export const getPreOrderDraftOrderInputs = (): Record<
  DraftOrderActionType,
  DraftPreOrderInputParams
> => ({
  CREATE_DRAFT_ORDER: preOrderCreateDraftParams,
  UPDATE_DRAFT_ORDER: preOrderUpdateDraftParams,
});

export const getDraftOrderInputParams = (
  draftOrderInputParams: Record<DraftOrderActionType, DraftPreOrderInputParams>,
): EditDraftOrderRequestType => {
  return (draftPreOrder: DraftPreOrderType): EditDraftOrderRequestParams => {
    const action = draftPreOrder.action;
    let query: EditDraftOrderRequestParams['query'];

    switch (action) {
      case 'CREATE_DRAFT_ORDER':
        query = PREORDER_CREATE_DRAFT_ORDER;
        break;
      case 'UPDATE_DRAFT_ORDER':
        query = PREORDER_UPDATE_DRAFT_ORDER;
        break;
    }

    return {
      query,
      variables: draftOrderInputParams[action](draftPreOrder),
    };
  };
};

const getCtxErrorMsg =
  (dItem: DraftPreOrderType): ErrorMessageType =>
  () =>
    `Admin api did to return a draft order id for window ${dItem.preOrder.orderWindowLabel} by customer ${dItem.preOrder.customer.id}`;

export async function* saveDraftOrderGen(
  adminApi: AdminApiContextWithoutRest,
  items: Record<string, DraftPreOrderType>,
  draftInputParams: EditDraftOrderRequestType,
) {
  for (const dKey of Object.keys(items)) {
    const { query, variables } = draftInputParams(items[dKey]);
    const response = await adminApi.graphql(query, {
      variables,
    });
    const errMsgCtx = getCtxErrorMsg(items[dKey]);
    const { data } = await response.json();
    if (!data) {
      throw new Error(errMsgCtx());
    }

    const draftItem = getDraftOrderMutationResult(errMsgCtx, data);
    if (draftItem instanceof Error) {
      throw draftItem;
    }

    yield {
      itemKey: dKey,
      draftId: draftItem.id,
    };
  }
}

export const saveDraftOrder = async (
  saveDraftResponses: AsyncGenerator<{ itemKey: string; draftId: string }>,
  items: Record<string, DraftPreOrderType>,
): Promise<SaveDraftPreOrderResponseType> => {
  const result = {} as Record<string, DraftPreOrderType>;
  for await (const draftResponse of saveDraftResponses) {
    try {
      if (!items[draftResponse.itemKey]) {
        continue;
      }

      result[draftResponse.itemKey] = {
        ...items[draftResponse.itemKey],
        draftOrderId: draftResponse.draftId,
      };
    } catch (err) {
      return apiErrorResponse(err as Error, 400);
    }
  }

  return {
    status: 'success',
    items: result,
  };
};
