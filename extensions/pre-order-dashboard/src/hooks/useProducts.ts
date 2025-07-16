import { useQuery } from '@tanstack/react-query';
import { flattenConnection } from '@shopify/hydrogen-react';
import type { CollectionQuery } from '../../../../app/types/storefront.generated';

async function fetchCollection(collectionHandle: string = 'all') {
  const response = await fetch(`apps/pre-order/api/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    },
    body: JSON.stringify({ collectionHandle }),
  });

  if (!response.ok) {
    throw new Error('Network response was not ok');
  }

  const data: CollectionQuery = await response.json();

  const products = flattenConnection(data?.collection?.products).map(
    (product) => {
      const variants = flattenConnection(product?.variants);

      return {
        ...product,
        variants,
      };
    },
  );

  return { products };
}

export function useProducts(collectionHandle: string = 'all') {
  return useQuery({
    queryKey: ['products', collectionHandle],
    queryFn: () => fetchCollection(collectionHandle),
  });
}
