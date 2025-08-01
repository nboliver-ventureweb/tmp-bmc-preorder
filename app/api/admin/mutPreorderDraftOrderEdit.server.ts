import { type AdminApiContextWithoutRest } from 'node_modules/@shopify/shopify-app-remix/dist/ts/server/clients';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from 'app/lib/httpUtils.server';
import { type ApiResponseStatus } from 'app/lib/constants';
import {
  type PreorederDraftOrderUpdateMutation,
  type PreorederDraftOrderCreateMutation,
} from 'app/types/admin.generated';
import { type DraftOrderInput } from 'app/types/admin.types.d';
import { type DraftPreOrderType } from 'app/lib/draftOrders';

type EditDraftOrderRequestParams = {
  query:
    | typeof PREORDER_CREATE_DRAFT_ORDER
    | typeof PREORDER_UPDATE_DRAFT_ORDER;
  variables: DraftOrderInput;
};

type EditDraftOrderRequestType = {
  getRequestParams: (
    draftPreOrder: DraftPreOrderType,
  ) => EditDraftOrderRequestParams;
};

type SaveDraftOrderType = {
  status: ApiResponseStatus;
  items: Record<string, DraftPreOrderType>;
};

type SaveDraftOrderResponseType = SaveDraftOrderType | ApiErrorResponseType;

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

export const saveDraftOrder = async (
  adminApi: AdminApiContextWithoutRest,
  items: Record<string, DraftPreOrderType>,
  editDraftRequest: EditDraftOrderRequestType,
): Promise<SaveDraftOrderResponseType> => {
  const updateRequests = Object.keys(items).map(async (item) => {
    const params = editDraftRequest.getRequestParams(items[item]);
    const response = await adminApi.graphql(params.query, {
      variables: { input: params.variables },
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
