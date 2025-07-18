import { useProducts } from '../hooks/useProducts';
import { ProductVariantRow } from './ProductVariantRow';

export function Layout({
  settings,
}: {
  settings: { collectionHandle: string | null };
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

  // TODO: improve styling
  if (!data || !data.products) {
    return <div>No products found.</div>;
  }

  const { products } = data || { products: [] };

  return (
    <div>
      <header>
        <h1 className="text-2xl font-bold text-gray-900">
          Pre-order Dashboard
        </h1>
      </header>
      <main className="py-6">
        <div className="collection-list">
          <p>Collection Handle: {settings.collectionHandle}</p>

          <table>
            <thead>
              <tr>
                <th className="collection-list__thumbnail">Thumbnail</th>
                <th className="collection-list__table--sticky-column">
                  Product Name
                </th>
                <th>
                  <span className="medium-down--hide">Size</span>
                  <span className="large-up--hide">Color</span>
                </th>
                <th>Model Year</th>
                <th>SKU</th>
                <th>MSRP</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) =>
                product.variants.map((variant) => (
                  <ProductVariantRow
                    key={variant.id}
                    product={product}
                    variant={variant}
                  />
                )),
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
