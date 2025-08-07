import { useQuery } from '@tanstack/react-query';
import { flattenConnection } from '@shopify/hydrogen-react';
import type { CollectionQuery } from '../../../../app/types/storefront.generated';
import type { ProductCollectionSortKeys } from '@shopify/hydrogen-react/storefront-api-types';
import type { FilterValue } from '../types/storefront';
import { PRODUCTS_QUERY_KEY, PROXY_ROUTES } from '../lib/constants';

interface UseProductsParams {
  collectionHandle: string | null;
  sortKey?: string;
  filters?: FilterValue[];
  reverse?: boolean;
}
interface FetchCollectionParams extends UseProductsParams {
  sortKey?: ProductCollectionSortKeys;
}

export async function fetchCollection({
  collectionHandle,
  sortKey,
  filters,
  reverse,
}: FetchCollectionParams) {
  const response = await fetch(PROXY_ROUTES.products, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ collectionHandle, sortKey, filters, reverse }),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch products. ${response.status}: ${response.statusText}`,
    );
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

export function useProductsQuery({
  collectionHandle,
  sortKey,
  filters: appliedFilters,
}: UseProductsParams) {
  let reverse = false;

  if (sortKey?.endsWith('_REVERSE')) {
    reverse = true;
    sortKey = sortKey.replace('_REVERSE', '');
  }

  const collectionSortKey = sortKey as ProductCollectionSortKeys;

  const filters = appliedFilters
    ?.map((filter) => {
      try {
        return JSON.parse(filter.input);
      } catch (error) {
        console.error('Error parsing filter:', filter.label, error);
        return null;
      }
    })
    .filter((filter) => filter !== null && filter !== undefined);

  return useQuery({
    queryKey: [PRODUCTS_QUERY_KEY, collectionHandle, sortKey, filters, reverse],
    queryFn: () =>
      fetchCollection({
        collectionHandle,
        sortKey: collectionSortKey,
        filters,
        reverse,
      }),
    placeholderData: (previousData) => previousData,
  });
}
