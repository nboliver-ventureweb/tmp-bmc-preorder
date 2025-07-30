import { type AdminApiContextWithoutRest } from 'node_modules/@shopify/shopify-app-remix/dist/ts/server/clients';
import { formatISO9075 } from 'date-fns';
import { type PreOrderItemType } from 'app/lib/preOrderItems';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from 'app/lib/httpUtils.server';
import { type ApiResponseStatus } from 'app/lib/constants';
import { type PreorederDraftOrderCreateMutation } from 'app/types/admin.generated';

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

type PreOrderCreateDraftOrderType = {
  status: ApiResponseStatus;
  draftOrderId: NonNullable<
    PreorederDraftOrderCreateMutation['draftOrderCreate']
  >['draftOrder'];
};

type PreOrderCreateDraftOrderResponseType =
  | PreOrderCreateDraftOrderType
  | ApiErrorResponseType;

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
