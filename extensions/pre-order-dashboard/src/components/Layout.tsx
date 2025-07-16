import { useProducts } from '../hooks/useProducts';
import { ProductVariantRow } from './ProductVariantRow';

export function Layout({
  settings,
}: {
  settings: { collectionHandle: string };
}) {
  const { collectionHandle } = settings;
  const { data, isLoading, error } = useProducts(collectionHandle);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return (
      <div>
        Error Message: {error instanceof Error ? error.message : String(error)}
      </div>
    );
  }

  const { products } = data || { products: [] };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Pre-order Dashboard
          </h1>
        </div>
      </header>
      <main className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p>Collection Handle: {settings.collectionHandle}</p>

          {products.map((product) =>
            product.variants.map((variant) => (
              <ProductVariantRow
                key={product.handle}
                product={product}
                variant={variant}
              />
            )),
          )}
        </div>
      </main>
    </div>
  );
}
