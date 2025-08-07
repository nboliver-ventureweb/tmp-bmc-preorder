import { useProductsQuery } from '../hooks/useProducts';
import { Filters } from './Filters';

import { useFilters } from '../hooks/useFilters';
import { useEffect, useState } from 'react';
import { PreorderForm } from './PreorderForm';
import type { InitialDataType } from '../types/app';
import { LoadingSpinner } from './LoadingSpinner';
import { useApp } from '../hooks/useApp';
import { useDraftOrdersQuery } from '../hooks/useDraftOrders';
import { Alert } from './Alert';

export function Layout() {
  const {
    settings: { collectionHandle },
  } = useApp();
  const { appliedFilters, sortKey } = useFilters();
  const [initialProductData, setInitialProductData] =
    useState<InitialDataType>(null);

  const draftOrdersQuery = useDraftOrdersQuery();

  const productsQuery = useProductsQuery({
    collectionHandle,
    sortKey,
    filters: appliedFilters,
  });

  // Set initial product data when productsQuery is successful and initialProductData is not set
  useEffect(() => {
    if (productsQuery.data && !initialProductData) {
      setInitialProductData(productsQuery.data);
    }
  }, [productsQuery.data, initialProductData]);

  if (productsQuery.isPending || draftOrdersQuery.isPending) {
    return (
      <div className="p-10 flex items-center justify-center">
        <LoadingSpinner isLoading={true} />
      </div>
    );
  }

  const ErrorMessage = ({ error }: { error: typeof productsQuery.error }) => (
    <Alert>{error instanceof Error ? error.message : String(error)}</Alert>
  );

  if (productsQuery.isError) {
    return <ErrorMessage error={productsQuery.error} />;
  }
  if (draftOrdersQuery.isError) {
    return <ErrorMessage error={draftOrdersQuery.error} />;
  }

  if (!productsQuery.data || !productsQuery.data.products) {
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

  const { products, availableFilters } = productsQuery.data;

  return (
    <div>
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Preorder Dashboard</h1>
      </header>
      <div className="relative">
        <p>Collection Handle: {collectionHandle}</p>
        <div className="collection-list">
          <Filters
            isLoading={productsQuery.isFetching}
            availableFilters={availableFilters}
          />

          <PreorderForm
            initialProductData={initialProductData}
            initialQuantities={draftOrdersQuery.data}
            products={products}
          />
        </div>
      </div>
    </div>
  );
}
