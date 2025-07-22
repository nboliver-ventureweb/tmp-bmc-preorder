import { useQuery } from '@tanstack/react-query';
import { flattenConnection } from '@shopify/hydrogen-react';
import type { CollectionQuery } from '../../../../app/types/storefront.generated';
import type {
  ProductCollectionSortKeys,
  ProductFilter,
} from '@shopify/hydrogen-react/storefront-api-types';

interface FetchCollectionParams {
  collectionHandle: string | null;
  sortKey?: ProductCollectionSortKeys;
  filters?: ProductFilter[];
  reverse?: boolean;
}

async function fetchCollection({
  collectionHandle,
  sortKey,
  filters,
  reverse,
}: FetchCollectionParams) {
  const response = await fetch(`/apps/pre-order/api/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ collectionHandle, sortKey, filters, reverse }),
  });

  if (!response.ok) {
    throw new Error('Network response was not ok');
  }

  const data: CollectionQuery = await response.json();

  if (!data?.collection) {
    return null;
  }

  const products = flattenConnection(data?.collection?.products).map(
    (product) => {
      const variants = flattenConnection(product?.variants);

      return {
        ...product,
        variants,
      };
    },
  );

  const availableFilters = data.collection.products?.filters || [];

  return { products, availableFilters };
}

export function useProducts({
  collectionHandle,
  sortKey,
  filters: serializedFilters,
}: FetchCollectionParams) {
  let reverse = false;

  if (sortKey?.endsWith('_REVERSE')) {
    reverse = true;
    sortKey = sortKey.replace('_REVERSE', '') as ProductCollectionSortKeys;
  }

  const filters = serializedFilters?.map((filter) => {
    try {
      return JSON.parse(filter);
    } catch (error) {
      console.error('Error parsing filter:', filter, error);
      return null;
    }
  });

  return useQuery({
    queryKey: ['products', collectionHandle, sortKey, filters, reverse],
    queryFn: () =>
      fetchCollection({
        collectionHandle,
        sortKey,
        filters,
        reverse,
      }),
    placeholderData: (previousData) => previousData,
  });
}
