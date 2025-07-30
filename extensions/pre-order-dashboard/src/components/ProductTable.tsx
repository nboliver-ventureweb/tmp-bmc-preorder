import { ProductVariantRow } from './ProductVariantRow';
import type { Product } from '../types/storefront';
import { useApp } from '../hooks/useApp';

interface ProductTableProps {
  products: Product[];
}

export function ProductTable({ products }: ProductTableProps) {
  const { orderWindows } = useApp();

  return (
    <div className="collection-list__table-wrapper">
      <table>
        {/* TODO: translations */}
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
            {orderWindows.map((window, index) => (
              <th key={index}>
                {window.startDateLabel} - {window.endDateLabel}
              </th>
            ))}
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
  );
}
