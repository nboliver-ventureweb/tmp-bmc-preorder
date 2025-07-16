/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as AdminTypes from './admin.types';

export type MetafieldValueFragment = Pick<AdminTypes.Metafield, 'namespace' | 'key' | 'ownerType' | 'value' | 'jsonValue'>;

export type GetCustomerQueryVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
  namespaceCustom: AdminTypes.Scalars['String']['input'];
  keyContactID: AdminTypes.Scalars['String']['input'];
  keyPreOrderPriority: AdminTypes.Scalars['String']['input'];
}>;


export type GetCustomerQuery = { customer?: AdminTypes.Maybe<(
    Pick<AdminTypes.Customer, 'id' | 'tags'>
    & { defaultEmailAddress?: AdminTypes.Maybe<Pick<AdminTypes.CustomerEmailAddress, 'emailAddress'>>, metafield?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'namespace' | 'key' | 'ownerType' | 'value' | 'jsonValue'>>, companyContactProfiles: Array<{ company: (
        Pick<AdminTypes.Company, 'id' | 'name'>
        & { metafield?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'namespace' | 'key' | 'ownerType' | 'value' | 'jsonValue'>> }
      ) }> }
  )> };

export type GetParentProductMetafieldsQueryVariables = AdminTypes.Exact<{
  variantId: AdminTypes.Scalars['ID']['input'];
  first: AdminTypes.Scalars['Int']['input'];
  keys?: AdminTypes.InputMaybe<Array<AdminTypes.Scalars['String']['input']> | AdminTypes.Scalars['String']['input']>;
}>;


export type GetParentProductMetafieldsQuery = { productVariant?: AdminTypes.Maybe<{ product: (
      Pick<AdminTypes.Product, 'id' | 'title'>
      & { metafields: { nodes: Array<Pick<AdminTypes.Metafield, 'namespace' | 'key' | 'ownerType' | 'value' | 'jsonValue'>> } }
    ) }> };

export type PopulateProductMutationVariables = AdminTypes.Exact<{
  product: AdminTypes.ProductCreateInput;
}>;


export type PopulateProductMutation = { productCreate?: AdminTypes.Maybe<{ product?: AdminTypes.Maybe<(
      Pick<AdminTypes.Product, 'id' | 'title' | 'handle' | 'status'>
      & { variants: { edges: Array<{ node: Pick<AdminTypes.ProductVariant, 'id' | 'price' | 'barcode' | 'createdAt'> }> } }
    )> }> };

export type ShopifyRemixTemplateUpdateVariantMutationVariables = AdminTypes.Exact<{
  productId: AdminTypes.Scalars['ID']['input'];
  variants: Array<AdminTypes.ProductVariantsBulkInput> | AdminTypes.ProductVariantsBulkInput;
}>;


export type ShopifyRemixTemplateUpdateVariantMutation = { productVariantsBulkUpdate?: AdminTypes.Maybe<{ productVariants?: AdminTypes.Maybe<Array<Pick<AdminTypes.ProductVariant, 'id' | 'price' | 'barcode' | 'createdAt'>>> }> };

interface GeneratedQueryTypes {
  "\n  #graphql\n  query GetCustomer(\n    $id: ID!\n    $namespaceCustom: String!\n    $keyContactID: String!\n    $keyPreOrderPriority: String!\n  ) {\n    customer(id: $id) {\n      id\n      tags\n      defaultEmailAddress {\n        emailAddress\n      }\n      metafield(namespace: $namespaceCustom, key: $keyContactID) {\n        ...metafieldValue\n      }\n      companyContactProfiles {\n        company {\n          id\n          name\n          metafield(namespace: $namespaceCustom, key: $keyPreOrderPriority) {\n            ...metafieldValue\n          }\n        }\n      }\n    }\n  }\n  \n  #graphql\n  fragment metafieldValue on Metafield {\n    namespace\n    key\n    ownerType\n    value\n    jsonValue\n  }\n\n": {return: GetCustomerQuery, variables: GetCustomerQueryVariables},
  "\n  #graphql\n  query GetParentProductMetafields(\n    $variantId: ID!\n    $first: Int!\n    $keys: [String!]\n  ) {\n    productVariant(id: $variantId) {\n      product {\n        id\n        title\n        metafields(first: $first, keys: $keys) {\n          nodes {\n            ...metafieldValue\n          }\n        }\n      }\n    }\n  }\n  \n  #graphql\n  fragment metafieldValue on Metafield {\n    namespace\n    key\n    ownerType\n    value\n    jsonValue\n  }\n\n": {return: GetParentProductMetafieldsQuery, variables: GetParentProductMetafieldsQueryVariables},
}

interface GeneratedMutationTypes {
  "#graphql\n      mutation populateProduct($product: ProductCreateInput!) {\n        productCreate(product: $product) {\n          product {\n            id\n            title\n            handle\n            status\n            variants(first: 10) {\n              edges {\n                node {\n                  id\n                  price\n                  barcode\n                  createdAt\n                }\n              }\n            }\n          }\n        }\n      }": {return: PopulateProductMutation, variables: PopulateProductMutationVariables},
  "#graphql\n    mutation shopifyRemixTemplateUpdateVariant($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {\n      productVariantsBulkUpdate(productId: $productId, variants: $variants) {\n        productVariants {\n          id\n          price\n          barcode\n          createdAt\n        }\n      }\n    }": {return: ShopifyRemixTemplateUpdateVariantMutation, variables: ShopifyRemixTemplateUpdateVariantMutationVariables},
}
declare module '@shopify/admin-api-client' {
  type InputMaybe<T> = AdminTypes.InputMaybe<T>;
  interface AdminQueries extends GeneratedQueryTypes {}
  interface AdminMutations extends GeneratedMutationTypes {}
}
