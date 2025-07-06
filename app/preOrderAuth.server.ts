import { type AdminApiContextWithoutRest } from 'node_modules/@shopify/shopify-app-remix/dist/ts/server/clients';
import { getGIDFromId } from './lib/utils';
import { CUSTOMER_QUERY } from './lib/queries';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from './lib/httpUtils.server';
import { type ApiResponseStatus } from './lib/constants';
import { NullDataError } from './lib/errors';
import { type CustomerQueryType } from './lib/schemas';
import { authCustomer } from './lib/authorizeCustomer';

type CustomerResponseType = {
  status: ApiResponseStatus;
  customer: CustomerQueryType;
};

type AuthorizedCustomerResponse = CustomerResponseType | ApiErrorResponseType;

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

    return {
      status: 'success',
      customer: authResult,
    };
  } catch (err) {
    return apiErrorResponse(err as Error, 400);
  }
};
