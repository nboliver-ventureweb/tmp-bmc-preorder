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
  };
}

const COLLECTION_QUERY = /* GraphQL */ `
  #graphql
  query Collection(
    $collectionHandle: String!
    $sortKey: ProductCollectionSortKeys
    $filters: [ProductFilter!]
  ) {
    collection(handle: $collectionHandle) {
      handle
      products(first: 250, sortKey: $sortKey, filters: $filters) {
        nodes {
          handle
          title
          modelYear: metafield(namespace: "custom", key: "model_year") {
            value
          }
          color: metafield(namespace: "custom", key: "color") {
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

  const response = await storefront.graphql(COLLECTION_QUERY, {
    variables: {
      collectionHandle,
      sortKey,
      filters,
    },
  });

  const { data } = await response.json();

  return { collection: data?.collection };
}
