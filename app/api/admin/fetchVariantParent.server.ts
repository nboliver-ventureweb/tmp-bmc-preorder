import { METAFIELD_FRAGMENT } from './fragments';

export const PARENT_PRODUCT_METAFIELDS = /* GraphQL */ `
  #graphql
  query GetParentProductMetafields(
    $variantId: ID!
    $namespaceCustom: String!
    $keyModelYear: String!
  ) {
    productVariant(id: $variantId) {
      product {
        id
        title
        modelYear: metafield(namespace: $namespaceCustom, key: $keyModelYear) {
          ...metafieldValue
        }
      }
    }
  }
  ${METAFIELD_FRAGMENT}
`;
