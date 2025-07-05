import { type AdminApiContextWithoutRest } from 'node_modules/@shopify/shopify-app-remix/dist/ts/server/clients';
import { type GetCustomerQuery } from './types/admin.generated.d';
import { getGIDFromId } from './lib/utils';
import { CUSTOMER_QUERY } from './lib/queries';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from './lib/httpUtils.server';
import { type ApiResponseStatus } from './lib/constants';
import { NullDataError } from './lib/errors';

export type CustomerResponseType = {
  status: ApiResponseStatus;
  customer: NonNullable<GetCustomerQuery['customer']>;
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
  //TODO - Authorize customer after inspecting metafield data.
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

    return {
      status: 'success',
      customer: data.customer,
    };
  } catch (err) {
    return apiErrorResponse(err as Error, 400);
  }
};
