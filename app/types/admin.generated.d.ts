/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as AdminTypes from './admin.types';

export type GetDraftOrdersByQueryQueryVariables = AdminTypes.Exact<{
  limit: AdminTypes.Scalars['Int']['input'];
  query: AdminTypes.Scalars['String']['input'];
}>;


export type GetDraftOrdersByQueryQuery = { draftOrders: { nodes: Array<Pick<AdminTypes.DraftOrder, 'id' | 'tags'>> } };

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

export type GetVariantModelYearQueryVariables = AdminTypes.Exact<{
  variantId: AdminTypes.Scalars['ID']['input'];
  namespaceCustom: AdminTypes.Scalars['String']['input'];
  keyModelYear: AdminTypes.Scalars['String']['input'];
}>;


export type GetVariantModelYearQuery = { productVariant?: AdminTypes.Maybe<{ product: (
      Pick<AdminTypes.Product, 'id' | 'title'>
      & { modelYear?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'namespace' | 'key' | 'ownerType' | 'value' | 'jsonValue'>> }
    ) }> };

export type MetafieldValueFragment = Pick<AdminTypes.Metafield, 'namespace' | 'key' | 'ownerType' | 'value' | 'jsonValue'>;

export type PreorederDraftOrderCreateMutationVariables = AdminTypes.Exact<{
  input: AdminTypes.DraftOrderInput;
}>;


export type PreorederDraftOrderCreateMutation = { draftOrderCreate?: AdminTypes.Maybe<{ draftOrder?: AdminTypes.Maybe<Pick<AdminTypes.DraftOrder, 'id'>> }> };

export type PreorederDraftOrderUpdateMutationVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
  input: AdminTypes.DraftOrderInput;
}>;


export type PreorederDraftOrderUpdateMutation = { draftOrderUpdate?: AdminTypes.Maybe<{ draftOrder?: AdminTypes.Maybe<Pick<AdminTypes.DraftOrder, 'id'>> }> };

interface GeneratedQueryTypes {
  "\n  #graphql\n  query GetDraftOrdersByQuery($limit: Int!, $query: String!) {\n    draftOrders(first: $limit, query: $query) {\n      nodes {\n        id\n        tags\n      }\n    }\n  }\n": {return: GetDraftOrdersByQueryQuery, variables: GetDraftOrdersByQueryQueryVariables},
  "\n  #graphql\n  query GetCustomer(\n    $id: ID!\n    $namespaceCustom: String!\n    $keyContactID: String!\n    $keyPreOrderPriority: String!\n  ) {\n    customer(id: $id) {\n      id\n      tags\n      defaultEmailAddress {\n        emailAddress\n      }\n      sapAccountId: metafield(namespace: $namespaceCustom, key: $keyContactID) {\n        ...metafieldValue\n      }\n      companyContactProfiles {\n        company {\n          id\n          name\n          metafield(namespace: $namespaceCustom, key: $keyPreOrderPriority) {\n            ...metafieldValue\n          }\n        }\n      }\n    }\n  }\n  \n  #graphql\n  fragment metafieldValue on Metafield {\n    namespace\n    key\n    ownerType\n    value\n    jsonValue\n  }\n\n": {return: GetCustomerQuery, variables: GetCustomerQueryVariables},
  "\n  #graphql\n  query GetVariantModelYear(\n    $variantId: ID!\n    $namespaceCustom: String!\n    $keyModelYear: String!\n  ) {\n    productVariant(id: $variantId) {\n      product {\n        id\n        title\n        modelYear: metafield(namespace: $namespaceCustom, key: $keyModelYear) {\n          ...metafieldValue\n        }\n      }\n    }\n  }\n  \n  #graphql\n  fragment metafieldValue on Metafield {\n    namespace\n    key\n    ownerType\n    value\n    jsonValue\n  }\n\n": {return: GetVariantModelYearQuery, variables: GetVariantModelYearQueryVariables},
}

interface GeneratedMutationTypes {
  "\n  #graphql\n  mutation preorederDraftOrderCreate($input: DraftOrderInput!) {\n    draftOrderCreate(input: $input) {\n      draftOrder {\n        id\n      }\n    }\n  }\n": {return: PreorederDraftOrderCreateMutation, variables: PreorederDraftOrderCreateMutationVariables},
  "\n  #graphql\n  mutation preorederDraftOrderUpdate($id: ID!, $input: DraftOrderInput!) {\n    draftOrderUpdate(id: $id, input: $input) {\n      draftOrder {\n        id\n      }\n    }\n  }\n": {return: PreorederDraftOrderUpdateMutation, variables: PreorederDraftOrderUpdateMutationVariables},
}
declare module '@shopify/admin-api-client' {
  type InputMaybe<T> = AdminTypes.InputMaybe<T>;
  interface AdminQueries extends GeneratedQueryTypes {}
  interface AdminMutations extends GeneratedMutationTypes {}
}
