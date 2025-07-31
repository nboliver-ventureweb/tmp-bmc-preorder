import { type AdminApiContextWithoutRest } from 'node_modules/@shopify/shopify-app-remix/dist/ts/server/clients';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from 'app/lib/httpUtils.server';
import { DraftOrderStatus } from 'app/types/admin.types.d';
import { type CustomerResponseType } from './fetchPreorderCustomer.server';
import { type PreOrderRequestType } from 'app/lib/schemas';
import { getPreOrderTags } from 'app/lib/preOrderTags';
import { type GetDraftOrdersByQueryQuery } from 'app/types/admin.generated';
import { type ApiResponseStatus } from 'app/lib/constants';

export type DraftOrdersByTagsType = {
  status: ApiResponseStatus;
  draftOrders: GetDraftOrdersByQueryQuery['draftOrders']['nodes'];
};
type DraftOrdersByTagsResponseType =
  | DraftOrdersByTagsType
  | ApiErrorResponseType;

const DEFAULT_QUERY_LIMIT = 50;

const DRAFT_ORDERS_BY_QUERY = /* GraphQL */ `
  #graphql
  query GetDraftOrdersByQuery($limit: Int!, $query: String!) {
    draftOrders(first: $limit, query: $query) {
      nodes {
        id
        tags
      }
    }
  }
`;

export const fetchDraftOrderByPreorderTags = async (
  adminApi: AdminApiContextWithoutRest,
  { customer }: CustomerResponseType,
  preOrderRequest: PreOrderRequestType,
): Promise<DraftOrdersByTagsResponseType> => {
  const tagQuery = `tag:${getPreOrderTags(customer, preOrderRequest).join(' OR ')} -status:${DraftOrderStatus['Completed']}`;

  try {
    const response = await adminApi.graphql(DRAFT_ORDERS_BY_QUERY, {
      variables: {
        limit: DEFAULT_QUERY_LIMIT,
        query: tagQuery,
      },
    });

    const { data } = await response.json();
    if (!data?.draftOrders) {
      return apiErrorResponse(
        new Error('GetDraftOrdersByQuery did not return any data.'),
      );
    }

    return {
      status: 'success',
      draftOrders: data.draftOrders.nodes,
    };
  } catch (err) {
    return apiErrorResponse(err as Error, 400);
  }
};
