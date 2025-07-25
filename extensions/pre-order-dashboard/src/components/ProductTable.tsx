import { ProductVariantRow } from './ProductVariantRow';
import type { Product } from '../types/storefront';
import { useApp } from '../hooks/useApp';

interface ProductTableProps {
  products: Product[];
}

const locale = `${window.Shopify.locale}-${window.Shopify.country}`;
const dateOptions: Intl.DateTimeFormatOptions = {
  month: 'short',
  day: '2-digit',
};

export function ProductTable({ products }: ProductTableProps) {
  const {
    settings: { dates },
  } = useApp();

  const dateLabels = Object.values(dates).map(({ start, end }) => ({
    start: start ? start.toLocaleDateString(locale, dateOptions) : 'N/A',
    end: end ? end.toLocaleDateString(locale, dateOptions) : 'N/A',
  }));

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
            {dateLabels.map((label, index) => (
              <th key={index}>
                {label.start} - {label.end}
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
