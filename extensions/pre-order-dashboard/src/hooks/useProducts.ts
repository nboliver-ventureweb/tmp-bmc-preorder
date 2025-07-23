import { useQuery } from '@tanstack/react-query';
import { flattenConnection } from '@shopify/hydrogen-react';
import type { CollectionQuery } from '../../../../app/types/storefront.generated';
import type { ProductCollectionSortKeys } from '@shopify/hydrogen-react/storefront-api-types';
import type { FilterValue } from '../types/storefront';

interface FetchCollectionParams {
  collectionHandle: string | null;
  sortKey?: ProductCollectionSortKeys;
  filters?: FilterValue[];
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
  filters: appliedFilters,
}: FetchCollectionParams) {
  let reverse = false;

  if (sortKey?.endsWith('_REVERSE')) {
    reverse = true;
    sortKey = sortKey.replace('_REVERSE', '') as ProductCollectionSortKeys;
  }

  const filters = appliedFilters?.map((filter) => {
    try {
      return JSON.parse(filter.input);
    } catch (error) {
      console.error('Error parsing filter:', filter.label, error);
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
