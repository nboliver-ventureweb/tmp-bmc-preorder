import { type AdminApiContextWithoutRest } from 'node_modules/@shopify/shopify-app-remix/dist/ts/server/clients';
import { formatISO9075 } from 'date-fns';
import { type PreOrderItemType } from 'app/lib/preOrderItems';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from 'app/lib/httpUtils.server';
import {
  DraftOrderActionType,
  type ApiResponseStatus,
} from 'app/lib/constants';
import {
  PreorederDraftOrderUpdateMutation,
  type PreorederDraftOrderCreateMutation,
} from 'app/types/admin.generated';
import { type DraftOrderInput } from 'app/types/admin.types.d';
import { DraftPreOrderType } from 'app/lib/draftOrders';

type PreOrderCreateDraftOrderType = {
  status: ApiResponseStatus;
  draftOrderId: NonNullable<
    PreorederDraftOrderCreateMutation['draftOrderCreate']
  >['draftOrder'];
};

type PreOrderCreateDraftOrderResponseType =
  | PreOrderCreateDraftOrderType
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

const saveDraftOrder = async (
  adminApi: AdminApiContextWithoutRest,
  items: Record<string, DraftPreOrderType>,
  editDraftRequest: EditDraftOrderRequestType,
) => {
  const updateRequests = Object.keys(items).map(async (item) => {
    const params = editDraftRequest.getRequestParams(items[item]);
    const response = await adminApi.graphql(params.query, {
      variables: { input: params.variables },
    });

    const { data } = await response.json();
    const createDraftId = (data as PreorederDraftOrderCreateMutation)
      .draftOrderCreate?.draftOrder?.id;
    const updateDraftId = (data as PreorederDraftOrderUpdateMutation)
      .draftOrderUpdate?.draftOrder?.id;
    if (createDraftId) {
      return createDraftId;
    }

    if (updateDraftId) {
      return updateDraftId;
    }

    throw new Error(
      `Failed to save draft order for window ${items[item].preOrder.orderWindowLabel} by customer ${items[item].preOrder.customer.id}`,
    );
  });
};

export const createDraftOrder = async (
  adminApi: AdminApiContextWithoutRest,
  item: PreOrderItemType,
): Promise<PreOrderCreateDraftOrderResponseType> => {
  try {
    const response = await adminApi.graphql(PREORDER_CREATE_DRAFT_ORDER, {
      variables: {
        input: {
          purchasingEntity: {
            customerId: item.customer.id,
          },
          tags: [item.orderTag],
          lineItems: item.items.map(({ variantId, qty, requestedDate }) => ({
            variantId,
            quantity: qty,
            customAttributes: [
              {
                key: 'Requested Date',
                value: formatISO9075(requestedDate),
              },
            ],
          })),
        },
      },
    });

    const { data } = await response.json();
    if (!data?.draftOrderCreate?.draftOrder) {
      return apiErrorResponse(new Error('Failed to create draft order.'));
    }

    return {
      status: 'success',
      draftOrderId: data.draftOrderCreate.draftOrder,
    };
  } catch (err) {
    return apiErrorResponse(err as Error, 400);
  }
};
