import { useProducts } from '../hooks/useProducts';
import { Filters } from './Filters';

import { useFilters } from '../hooks/useFilters';
import { useEffect, useState } from 'react';
import { PreorderForm } from './PreorderForm';
import type { InitialDataType } from '../types/app';
import { LoadingSpinner } from './LoadingSpinner';
import { useApp } from '../hooks/useApp';

export function Layout() {
  const {
    settings: { collectionHandle },
  } = useApp();
  const { appliedFilters, sortKey } = useFilters();
  const [initialData, setInitialData] = useState<InitialDataType>(null);

  const { data, isPending, isError, error, isFetching } = useProducts({
    collectionHandle,
    sortKey,
    filters: appliedFilters,
  });

  useEffect(() => {
    if (data && !initialData) {
      setInitialData(data);
    }
  }, [data, initialData]);

  if (isPending) {
    return (
      <div className="p-10 flex items-center justify-center">
        <LoadingSpinner isLoading={true} />
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        Error Message: {error instanceof Error ? error.message : String(error)}
      </div>
    );
  }

  if (!data || !data.products) {
    return (
      <div className="page-width page-content text-center">
        <header className="section-header section-header--404">
          <h1 className="section-header__title">No products found</h1>
          <div className="rte text-spacing">
            <p>
              <a href="/">Continue shopping</a>
            </p>
          </div>
        </header>
      </div>
    );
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
        <p>Collection Handle: {collectionHandle}</p>
        <div className="collection-list">
          <Filters isLoading={isFetching} availableFilters={availableFilters} />

          <PreorderForm initialData={initialData} products={products} />
        </div>
      </div>
    </div>
  );
}
