import { useProducts } from '../hooks/useProducts';
import { Filters } from './Filters';
import { ProductTable } from './ProductTable';
import { useFilters } from '../hooks/useFilters';

interface LayoutProps {
  settings: {
    collectionHandle: string | null;
  };
}

export function Layout({ settings }: LayoutProps) {
  const { collectionHandle } = settings;
  const { appliedFilters, sortKey } = useFilters();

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
        <p>Collection Handle: {settings.collectionHandle}</p>
        <div className="collection-list">
          <Filters isLoading={isFetching} availableFilters={availableFilters} />

          <ProductTable products={products} />
        </div>
      </div>
    </div>
  );
}
