export const CUSTOMER_QUERY = /* GraphQL */ `
  #graphql
  query GetCustomer($id: ID!) {
    customer(id: $id) {
      id
      tags
      defaultEmailAddress {
        emailAddress
      }
      metafields(first: 50) {
        nodes {
          key
          namespace
          ownerType
          type
          value
          jsonValue
        }
      }
    }
  }
`;
