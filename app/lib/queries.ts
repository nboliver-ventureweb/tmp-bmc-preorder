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
        key
        namespace
        ownerType
        value
        jsonValue
      }
      companyContactProfiles {
        company {
          id
          name
          metafield(namespace: $namespaceCustom, key: $keyPreOrderPriority) {
            key
            namespace
            ownerType
            value
            jsonValue
          }
        }
      }
    }
  }
`;
