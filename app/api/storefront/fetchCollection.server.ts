import type { StorefrontApiContext } from '@shopify/shopify-app-remix/server';
import type {
  ProductFilter,
  ProductCollectionSortKeys,
} from 'app/types/storefront.types';

interface FetchCollectionParams {
  storefront: StorefrontApiContext;
  params: {
    collectionHandle?: string;
    sortKey?: ProductCollectionSortKeys;
    filters?: ProductFilter[];
    reverse?: boolean;
  };
}

const COLLECTION_QUERY = /* GraphQL */ `
  #graphql
  query Collection(
    $collectionHandle: String!
    $sortKey: ProductCollectionSortKeys
    $filters: [ProductFilter!]
    $reverse: Boolean
  ) {
    collection(handle: $collectionHandle) {
      handle
      products(
        first: 250
        sortKey: $sortKey
        filters: $filters
        reverse: $reverse
      ) {
        nodes {
          handle
          title
          onlineStoreUrl
          modelYear: metafield(namespace: "custom", key: "model_year") {
            value
          }
          color: metafield(namespace: "custom", key: "color") {
            value
          }
          embargoDate: metafield(namespace: "custom", key: "embargo_date") {
            value
          }
          variants(first: 250) {
            nodes {
              id
              title
              availableForSale
              sku
              image {
                url(transform: { maxWidth: 352, scale: 2 })
                altText
                width
                height
              }
              selectedOptions {
                name
                value
              }
              msrp: metafield(namespace: "custom", key: "msrp") {
                value
              }
              price {
                amount
                currencyCode
              }
            }
          }
        }
        filters {
          id
          label
          type
          values {
            id
            label
            count
            input
          }
        }
      }
    }
  }
`;

export async function fetchCollection({
  storefront,
  params,
}: FetchCollectionParams) {
  const collectionHandle = params.collectionHandle || 'all';
  const sortKey = params.sortKey;
  const filters = params.filters;
  const reverse = params.reverse;

  const response = await storefront.graphql(COLLECTION_QUERY, {
    variables: {
      collectionHandle,
      sortKey,
      filters,
      reverse,
    },
  });

  const { data } = await response.json();

  return { collection: data?.collection };
}
