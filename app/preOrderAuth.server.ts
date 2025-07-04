import { getGIDFromId } from './lib/utils';

export const authCustomerFromRequest = (request: Request) => {
  const url = new URL(request.url);
  const customerId = url.searchParams.get('logged_in_customer_id');
  if (!customerId) {
    throw Response.json('Not Found', { status: 404 });
  }
  //TODO - Authorize customer after inspecting metafield data.

  return getGIDFromId(customerId, 'Customer');
};
