import { apiErrorResponse } from 'app/lib/httpUtils.server';
import { type PreOrderItemType } from 'app/lib/preOrderItems';
import { DraftOrderStatus } from 'app/types/admin.types.d';
import { type AdminApiContextWithoutRest } from 'node_modules/@shopify/shopify-app-remix/dist/ts/server/clients';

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

const getTagQueryOp = (items: Record<string, PreOrderItemType>) => {
  const tags = Object.keys(items).reduce((acc, next) => {
    acc.push(items[next].orderTag);

    return acc;
  }, [] as string[]);

  return tags.join(' OR ');
};

export const fetchDraftOrderByPreorderTags = async (
  adminApi: AdminApiContextWithoutRest,
  items: Record<string, PreOrderItemType>,
) => {
  const tagQuery = `tag:${getTagQueryOp(items)} -status:${DraftOrderStatus['Completed']}`;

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

    return data.draftOrders.nodes;
  } catch (err) {
    return apiErrorResponse(err as Error, 400);
  }
};
