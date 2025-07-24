import type { CurrencyCode } from '@shopify/hydrogen-react/storefront-api-types';
import type { CollectionQuery } from '../../../../app/types/storefront.generated';

export type Filter = NonNullable<
  CollectionQuery['collection']
>['products']['filters'][number];

export type FilterValue = Filter['values'][number];

export type Product = Omit<
  NonNullable<CollectionQuery['collection']>['products']['nodes'][number],
  'variants'
> & {
  variants: Variant[];
};

export type Variant = NonNullable<
  CollectionQuery['collection']
>['products']['nodes'][number]['variants']['nodes'][number];

export interface MSRP {
  amount: number;
  currency: CurrencyCode;
  market: string;
}
