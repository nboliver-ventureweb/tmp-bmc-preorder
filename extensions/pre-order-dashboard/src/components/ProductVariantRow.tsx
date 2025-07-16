import type { Product, Variant } from '../types/storefront';

interface ProductVariantRowProps {
  product: Product;
  variant: Variant;
}

export const ProductVariantRow = ({ product }: ProductVariantRowProps) => {
  return <div>{product.title}</div>;
};
