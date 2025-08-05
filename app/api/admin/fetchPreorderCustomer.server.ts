import { type AdminApiContextWithoutRest } from 'node_modules/@shopify/shopify-app-remix/dist/ts/server/clients';
import { getGIDFromId } from '../../lib/utils';
import { METAFIELD_FRAGMENT } from './fragments';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from '../../lib/httpUtils.server';
import {
  METAFIELD_KEY_PREORDER_PRIORITY,
  METAFIELD_NAMESPACE_CUSTOM,
  type ApiResponseStatus,
} from '../../lib/constants';
import { NullDataError } from '../../lib/errors';
import { authCustomer } from '../../lib/authorizeCustomer';
import { type CustomerQueryType } from 'app/lib/schemas';
import { type CompanyContact } from 'app/types/admin.types';

type CustomerCompany = Pick<
  CompanyContact['company'],
  'id' | 'externalId' | 'metafield'
>;

type CustomerQueryResponseType = {
  id: CustomerQueryType['id'];
  email: NonNullable<CustomerQueryType['defaultEmailAddress']>['emailAddress'];
  companyId: CustomerCompany['id'];
  companyExternalId: NonNullable<CustomerCompany['externalId']>;
  preOrderPriority: NonNullable<CustomerCompany['metafield']>['value'];
};

export type CustomerResponseType = {
  status: ApiResponseStatus;
  customer: CustomerQueryResponseType;
};

type AuthorizedCustomerResponse = CustomerResponseType | ApiErrorResponseType;

const CUSTOMER_QUERY = /* GraphQL */ `
  #graphql
  query GetCustomer(
    $id: ID!
    $namespaceCustom: String!
    $keyPreOrderPriority: String!
  ) {
    customer(id: $id) {
      id
      defaultEmailAddress {
        emailAddress
      }
      companyContactProfiles {
        company {
          id
          externalId
          metafield(namespace: $namespaceCustom, key: $keyPreOrderPriority) {
            ...metafieldValue
          }
        }
      }
    }
  }
  ${METAFIELD_FRAGMENT}
`;

export const authCustomerFromRequest = async (
  adminApi: AdminApiContextWithoutRest,
  request: Request,
): Promise<AuthorizedCustomerResponse> => {
  const url = new URL(request.url);
  const customerId = url.searchParams.get('logged_in_customer_id');
  if (!customerId) {
    return apiErrorResponse(new Error('Customer ID is required.'), 400);
  }

  try {
    const response = await adminApi.graphql(CUSTOMER_QUERY, {
      variables: {
        id: getGIDFromId(customerId, 'Customer'),
        namespaceCustom: METAFIELD_NAMESPACE_CUSTOM,
        keyPreOrderPriority: METAFIELD_KEY_PREORDER_PRIORITY,
      },
    });

    const { data } = await response.json();
    if (!data?.customer) {
      return apiErrorResponse(
        new NullDataError(`Customer ID ${customerId} not found.`),
        404,
      );
    }

    const authResult = authCustomer(data.customer);
    if (!authResult) {
      return apiErrorResponse(new Error('Unauthorized'), 401);
    }

    const { emailAddress } = authResult.defaultEmailAddress as NonNullable<
      CustomerQueryType['defaultEmailAddress']
    >;
    const [companyProfile] = authResult.companyContactProfiles as [
      CompanyContact,
      ...CompanyContact[],
    ];
    const externalId = companyProfile.company.externalId as NonNullable<
      CustomerCompany['externalId']
    >;
    const contact = companyProfile.company.metafield as NonNullable<
      CustomerCompany['metafield']
    >;

    return {
      status: 'success',
      customer: {
        id: authResult.id,
        email: emailAddress,
        companyId: companyProfile.company.id,
        companyExternalId: externalId,
        preOrderPriority: contact.value,
      },
    };
  } catch (err) {
    return apiErrorResponse(err as Error, 400);
  }
};
