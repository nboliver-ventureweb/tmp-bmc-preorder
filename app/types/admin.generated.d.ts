/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as AdminTypes from './admin.types';

export type GetCustomerQueryVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
  namespaceCustom: AdminTypes.Scalars['String']['input'];
  keyContactID: AdminTypes.Scalars['String']['input'];
  keyPreOrderPriority: AdminTypes.Scalars['String']['input'];
}>;


export type GetCustomerQuery = { customer?: AdminTypes.Maybe<(
    Pick<AdminTypes.Customer, 'id' | 'tags'>
    & { defaultEmailAddress?: AdminTypes.Maybe<Pick<AdminTypes.CustomerEmailAddress, 'emailAddress'>>, sapAccountId?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'namespace' | 'key' | 'ownerType' | 'value' | 'jsonValue'>>, companyContactProfiles: Array<{ company: (
        Pick<AdminTypes.Company, 'id' | 'name'>
        & { metafield?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'namespace' | 'key' | 'ownerType' | 'value' | 'jsonValue'>> }
      ) }> }
  )> };

export type GetParentProductMetafieldsQueryVariables = AdminTypes.Exact<{
  variantId: AdminTypes.Scalars['ID']['input'];
  namespaceCustom: AdminTypes.Scalars['String']['input'];
  keyModelYear: AdminTypes.Scalars['String']['input'];
}>;


export type GetParentProductMetafieldsQuery = { productVariant?: AdminTypes.Maybe<{ product: (
      Pick<AdminTypes.Product, 'id' | 'title'>
      & { modelYear?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'namespace' | 'key' | 'ownerType' | 'value' | 'jsonValue'>> }
    ) }> };

export type MetafieldValueFragment = Pick<AdminTypes.Metafield, 'namespace' | 'key' | 'ownerType' | 'value' | 'jsonValue'>;

interface GeneratedQueryTypes {
  "\n  #graphql\n  query GetCustomer(\n    $id: ID!\n    $namespaceCustom: String!\n    $keyContactID: String!\n    $keyPreOrderPriority: String!\n  ) {\n    customer(id: $id) {\n      id\n      tags\n      defaultEmailAddress {\n        emailAddress\n      }\n      sapAccountId: metafield(namespace: $namespaceCustom, key: $keyContactID) {\n        ...metafieldValue\n      }\n      companyContactProfiles {\n        company {\n          id\n          name\n          metafield(namespace: $namespaceCustom, key: $keyPreOrderPriority) {\n            ...metafieldValue\n          }\n        }\n      }\n    }\n  }\n  \n  #graphql\n  fragment metafieldValue on Metafield {\n    namespace\n    key\n    ownerType\n    value\n    jsonValue\n  }\n\n": {return: GetCustomerQuery, variables: GetCustomerQueryVariables},
  "\n  #graphql\n  query GetParentProductMetafields(\n    $variantId: ID!\n    $namespaceCustom: String!\n    $keyModelYear: String!\n  ) {\n    productVariant(id: $variantId) {\n      product {\n        id\n        title\n        modelYear: metafield(namespace: $namespaceCustom, key: $keyModelYear) {\n          ...metafieldValue\n        }\n      }\n    }\n  }\n  \n  #graphql\n  fragment metafieldValue on Metafield {\n    namespace\n    key\n    ownerType\n    value\n    jsonValue\n  }\n\n": {return: GetParentProductMetafieldsQuery, variables: GetParentProductMetafieldsQueryVariables},
}

interface GeneratedMutationTypes {
}
declare module '@shopify/admin-api-client' {
  type InputMaybe<T> = AdminTypes.InputMaybe<T>;
  interface AdminQueries extends GeneratedQueryTypes {}
  interface AdminMutations extends GeneratedMutationTypes {}
}
