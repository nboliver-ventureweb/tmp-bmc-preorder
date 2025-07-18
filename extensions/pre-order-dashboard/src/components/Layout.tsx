import { useState } from 'react';
import { useProducts } from '../hooks/useProducts';
import { Filters } from './Filters';
import { ProductTable } from './ProductTable';

interface LayoutProps {
  settings: {
    collectionHandle: string | null;
  };
}

export function Layout({ settings }: LayoutProps) {
  const { collectionHandle } = settings;
  const [appliedfilters, setAppliedFilters] = useState([]);

  const { data, isLoading, isError, error, isFetching } = useProducts({
    collectionHandle,
    sortKey: 'COLLECTION_DEFAULT',
    filters: appliedfilters,
  });

  if (isLoading) {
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

  const { products, filters } = data || {};

  return (
    <div>
      <header>
        <h1 className="text-2xl font-bold text-gray-900">
          Pre-order Dashboard {isFetching}
        </h1>
      </header>
      <main className="py-6">
        <p>Collection Handle: {settings.collectionHandle}</p>
        <div className="collection-list">
          <Filters filters={filters} setAppliedFilters={setAppliedFilters} />

          <ProductTable products={products} />
        </div>
      </main>
    </div>
  );
}
