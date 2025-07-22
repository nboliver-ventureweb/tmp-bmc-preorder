import { useState } from 'react';
import { useProducts } from '../hooks/useProducts';
import { Filters } from './Filters';
import { ProductTable } from './ProductTable';
import type {
  ProductFilter,
  ProductCollectionSortKeys,
} from '@shopify/hydrogen-react/storefront-api-types';

interface LayoutProps {
  settings: {
    collectionHandle: string | null;
  };
}

export function Layout({ settings }: LayoutProps) {
  const { collectionHandle } = settings;
  const [appliedFilters, setAppliedFilters] = useState<ProductFilter[]>([]);
  console.log('appliedFilters', appliedFilters);
  const [sortKey, setSortKey] =
    useState<ProductCollectionSortKeys>('COLLECTION_DEFAULT');

  const { data, isPending, isError, error, isFetching } = useProducts({
    collectionHandle,
    sortKey,
    filters: appliedFilters,
  });

  if (isPending) {
    return <div>Loading...</div>;
  }

  if (isError) {
    return (
      <div>
        Error Message: {error instanceof Error ? error.message : String(error)}
      </div>
    );
  }

  // TODO: improve styling
  if (!data || !data.products) {
    return <div>No products found.</div>;
  }

  const { products, availableFilters } = data || {};

  return (
    <div>
      <header>
        <h1 className="text-2xl font-bold text-gray-900">
          Pre-order Dashboard
        </h1>
      </header>
      <div className="relative">
        <p>Collection Handle: {settings.collectionHandle}</p>
        <div className="collection-list">
          <Filters
            isLoading={isFetching}
            setSortKey={setSortKey}
            availableFilters={availableFilters}
            appliedFilters={appliedFilters}
            setAppliedFilters={setAppliedFilters}
          />

          <ProductTable products={products} />
        </div>
      </div>
    </div>
  );
}
