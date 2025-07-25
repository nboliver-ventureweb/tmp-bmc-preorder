import { useFormContext, Controller } from 'react-hook-form';

import { useMoney } from '@shopify/hydrogen-react';
import type { Product, Variant } from '../types/storefront';
import type { MSRP } from '../types/storefront';
import { QuantityInput } from './QuantityInput';
import { useApp } from '../hooks/useApp';

interface ProductVariantRowProps {
  product: Product;
  variant: Variant;
}

export const ProductVariantRow = ({
  product,
  variant,
}: ProductVariantRowProps) => {
  const { orderWindows } = useApp();
  const { control } = useFormContext();
  const size = variant.selectedOptions.find(
    (option) => option.name === 'Size',
  )?.value;
  const color = product.color?.value;

  const msrpArray: MSRP[] = JSON.parse(variant.msrp?.value || '[]');
  const activeCurrency = window.Shopify.currency.active;
  const msrpValue = msrpArray.find((m) => m.currency === activeCurrency);

  const msrp = useMoney(
    msrpValue
      ? {
          amount: String(msrpValue.amount / 100),
          currencyCode: msrpValue.currency,
        }
      : {
          amount: '0',
          currencyCode: activeCurrency,
        },
  );

  const price = useMoney(variant.price);

  return (
    <tr>
      <td className="collection-list__thumbnail">
        {variant.image ? (
          <img
            className="collection-list__thumbnail-image"
            src={variant.image.url}
            alt={variant.image.altText || product.title}
            {...(variant.image.width && { width: variant.image.width })}
            {...(variant.image.height && { height: variant.image.height })}
          />
        ) : null}
      </td>
      <td className="collection-list__table--sticky-column">
        <span className="collection-list__product-title">{product.title}</span>
        <span className="collection-list__product-color medium-down--hide">
          {color}
        </span>
        <span className="large-up--hide">{size}</span>
      </td>
      <td className="collection-list__product-size">
        <span className="medium-down--hide">{size}</span>
        <span className="large-up--hide">{color}</span>
      </td>
      <td>{product.modelYear?.value}</td>
      <td>{variant.sku}</td>
      <td>{msrpValue === undefined ? null : msrp.localizedString}</td>
      <td>{price.localizedString}</td>

      {/* TODO: if window is invalid, don't show  */}
      {orderWindows.map(({ windowLabel, isValidConfig }) => {
        const name = `${variant.id}.${windowLabel}` as const;

        return (
          <td key={name}>
            {isValidConfig ? (
              <Controller
                name={name}
                control={control}
                render={({ field }) => (
                  <QuantityInput
                    name={name}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            ) : null}
          </td>
        );
      })}
    </tr>
  );
};
