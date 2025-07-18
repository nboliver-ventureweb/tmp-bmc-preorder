import { useQuery } from '@tanstack/react-query';
import { flattenConnection } from '@shopify/hydrogen-react';
import type { CollectionQuery } from '../../../../app/types/storefront.generated';
import type {
  ProductCollectionSortKeys,
  ProductFilter,
} from '../../../../app/types/storefront.types';

interface FetchCollectionParams {
  collectionHandle: string | null;
  sortKey: ProductCollectionSortKeys;
  filters: ProductFilter[];
}

export async function fetchCollection({
  collectionHandle,
  sortKey,
  filters,
}: FetchCollectionParams) {
  const response = await fetch(`/apps/pre-order/api/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    },
    body: JSON.stringify({ collectionHandle, sortKey, filters }),
  });

  if (!response.ok) {
    throw new Error('Network response was not ok');
  }

  const data: CollectionQuery = await response.json();

  if (!data?.collection) {
    return null;
  }

  console.log('Fetched collection:', data.collection);

  const products = flattenConnection(data?.collection?.products).map(
    (product) => {
      const variants = flattenConnection(product?.variants);

      return {
        ...product,
        variants,
      };
    },
  );

  const productFilters = data.collection.products?.filters || [];

  return { products, filters: productFilters };
}

export function useProducts({
  collectionHandle,
  sortKey,
  filters,
}: FetchCollectionParams) {
  return useQuery({
    queryKey: ['products', collectionHandle, sortKey, filters],
    queryFn: () => fetchCollection({ collectionHandle, sortKey, filters }),
  });
}
