/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as StorefrontTypes from './storefront.types';

export type CollectionQueryVariables = StorefrontTypes.Exact<{
  collectionHandle: StorefrontTypes.Scalars['String']['input'];
  sortKey?: StorefrontTypes.InputMaybe<StorefrontTypes.ProductCollectionSortKeys>;
  filters?: StorefrontTypes.InputMaybe<Array<StorefrontTypes.ProductFilter> | StorefrontTypes.ProductFilter>;
  reverse?: StorefrontTypes.InputMaybe<StorefrontTypes.Scalars['Boolean']['input']>;
}>;


export type CollectionQuery = { collection?: StorefrontTypes.Maybe<(
    Pick<StorefrontTypes.Collection, 'handle'>
    & { products: { nodes: Array<(
        Pick<StorefrontTypes.Product, 'handle' | 'title' | 'onlineStoreUrl'>
        & { modelYear?: StorefrontTypes.Maybe<Pick<StorefrontTypes.Metafield, 'value'>>, color?: StorefrontTypes.Maybe<Pick<StorefrontTypes.Metafield, 'value'>>, embargoDate?: StorefrontTypes.Maybe<Pick<StorefrontTypes.Metafield, 'value'>>, variants: { nodes: Array<(
            Pick<StorefrontTypes.ProductVariant, 'id' | 'title' | 'availableForSale' | 'sku'>
            & { image?: StorefrontTypes.Maybe<Pick<StorefrontTypes.Image, 'url' | 'altText' | 'width' | 'height'>>, selectedOptions: Array<Pick<StorefrontTypes.SelectedOption, 'name' | 'value'>>, msrp?: StorefrontTypes.Maybe<Pick<StorefrontTypes.Metafield, 'value'>>, price: Pick<StorefrontTypes.MoneyV2, 'amount' | 'currencyCode'> }
          )> } }
      )>, filters: Array<(
        Pick<StorefrontTypes.Filter, 'id' | 'label' | 'type'>
        & { values: Array<Pick<StorefrontTypes.FilterValue, 'id' | 'label' | 'count' | 'input'>> }
      )> } }
  )> };

interface GeneratedQueryTypes {
  "\n  #graphql\n  query Collection(\n    $collectionHandle: String!\n    $sortKey: ProductCollectionSortKeys\n    $filters: [ProductFilter!]\n    $reverse: Boolean\n  ) {\n    collection(handle: $collectionHandle) {\n      handle\n      products(\n        first: 250\n        sortKey: $sortKey\n        filters: $filters\n        reverse: $reverse\n      ) {\n        nodes {\n          handle\n          title\n          onlineStoreUrl\n          modelYear: metafield(namespace: \"custom\", key: \"model_year\") {\n            value\n          }\n          color: metafield(namespace: \"custom\", key: \"color\") {\n            value\n          }\n          embargoDate: metafield(namespace: \"custom\", key: \"embargo_date\") {\n            value\n          }\n          variants(first: 250) {\n            nodes {\n              id\n              title\n              availableForSale\n              sku\n              image {\n                url(transform: { maxWidth: 352, scale: 2 })\n                altText\n                width\n                height\n              }\n              selectedOptions {\n                name\n                value\n              }\n              msrp: metafield(namespace: \"custom\", key: \"msrp\") {\n                value\n              }\n              price {\n                amount\n                currencyCode\n              }\n            }\n          }\n        }\n        filters {\n          id\n          label\n          type\n          values {\n            id\n            label\n            count\n            input\n          }\n        }\n      }\n    }\n  }\n": {return: CollectionQuery, variables: CollectionQueryVariables},
}

interface GeneratedMutationTypes {
}
declare module '@shopify/storefront-api-client' {
  type InputMaybe<T> = StorefrontTypes.InputMaybe<T>;
  interface StorefrontQueries extends GeneratedQueryTypes {}
  interface StorefrontMutations extends GeneratedMutationTypes {}
}
