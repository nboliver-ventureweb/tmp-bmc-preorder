const METAFIELD_FRAGMENT = /* GraphQL */ `
  #graphql
  fragment metafieldValue on Metafield {
    namespace
    key
    ownerType
    value
    jsonValue
  }
`;

export const CUSTOMER_QUERY = /* GraphQL */ `
  #graphql
  query GetCustomer(
    $id: ID!
    $namespaceCustom: String!
    $keyContactID: String!
    $keyPreOrderPriority: String!
  ) {
    customer(id: $id) {
      id
      tags
      defaultEmailAddress {
        emailAddress
      }
      metafield(namespace: $namespaceCustom, key: $keyContactID) {
        ...metafieldValue
      }
      companyContactProfiles {
        company {
          id
          name
          metafield(namespace: $namespaceCustom, key: $keyPreOrderPriority) {
            ...metafieldValue
          }
        }
      }
    }
  }
  ${METAFIELD_FRAGMENT}
`;

export const PARENT_PRODUCT_METAFIELDS = /* GraphQL */ `
  #graphql
  query GetParentProductMetafields(
    $variantId: ID!
    $first: Int!
    $keys: [String!]
  ) {
    productVariant(id: $variantId) {
      product {
        id
        title
        metafields(first: $first, keys: $keys) {
          nodes {
            ...metafieldValue
          }
        }
      }
    }
  }
  ${METAFIELD_FRAGMENT}
`;
