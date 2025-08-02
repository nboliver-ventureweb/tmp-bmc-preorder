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
  type DraftOrderInput,
  type DraftOrderLineItemInput,
} from 'app/types/admin.types.d';
import { type DraftPreOrderType } from 'app/lib/draftOrders';
import { type DraftOrderTagUpdateAction } from 'app/lib/preOrderTags';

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
  mutData:
    | PreorederDraftOrderCreateMutation
    | PreorederDraftOrderUpdateMutation,
) => {
  if ('draftOrderCreate' in mutData) {
    return mutData.draftOrderCreate?.draftOrder;
  } else if ('draftOrderUpdate' in mutData) {
    return mutData.draftOrderUpdate?.draftOrder;
  }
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

export const saveDraftOrder = async (
  adminApi: AdminApiContextWithoutRest,
  items: Record<string, DraftPreOrderType>,
  draftInputParams: EditDraftOrderRequestType,
): Promise<SaveDraftPreOrderResponseType> => {
  const updateRequests = Object.keys(items).map(async (item) => {
    const { query, variables } = draftInputParams(items[item]);
    const response = await adminApi.graphql(query, {
      variables,
    });
    const { data } = await response.json();
    if (!data) {
      throw new Error(
        `Admin api did to return a response for window ${items[item].preOrder.orderWindowLabel} by customer ${items[item].preOrder.customer.id}`,
      );
    }

    const draftItem = getDraftOrderMutationResult(data);
    if (!draftItem?.id) {
      throw new Error(
        `Admin api did to return a draft order id for window ${items[item].preOrder.orderWindowLabel} by customer ${items[item].preOrder.customer.id}`,
      );
    }

    return {
      itemKey: item,
      draftId: draftItem.id,
    };
  });

  try {
    const draftOrderIds = await Promise.all(updateRequests);
    const result = Object.keys(items).reduce(
      (acc, next) => {
        const dItem = draftOrderIds.find((dItem) => dItem.itemKey === next);
        if (!dItem) {
          acc[next] = items[next];
          return acc;
        }

        acc[next] = {
          ...items[next],
          draftOrderId: dItem.draftId,
        };

        return acc;
      },
      {} as Record<string, DraftPreOrderType>,
    );

    return {
      status: 'success',
      items: result,
    };
  } catch (err) {
    return apiErrorResponse(err as Error, 400);
  }
};
