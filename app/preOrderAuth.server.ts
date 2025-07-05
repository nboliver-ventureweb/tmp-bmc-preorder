import { type AdminApiContextWithoutRest } from 'node_modules/@shopify/shopify-app-remix/dist/ts/server/clients';
import * as z from 'zod/v4';
import { MetafieldSchema } from './lib/schemas';
import { getGIDFromId } from './lib/utils';
import { CUSTOMER_QUERY } from './lib/queries';

const AuthCustomerResponseSchema = z.object({
  id: z.string(),
  email: z.email(),
  metafields: z.array(MetafieldSchema),
});

type AuthorizedCustomerResponseType = z.infer<
  typeof AuthCustomerResponseSchema
>;

export const authCustomerFromRequest = async (
  adminApi: AdminApiContextWithoutRest,
  request: Request,
) => {
  const url = new URL(request.url);
  const customerId = url.searchParams.get('logged_in_customer_id');
  if (!customerId) {
    throw Response.json('Not Found', { status: 404 });
  }
  //TODO - Authorize customer after inspecting metafield data.
  const response = await adminApi.graphql(CUSTOMER_QUERY, {
    variables: {
      id: getGIDFromId(customerId, 'Customer'),
    },
  });

  const { data } = await response.json();

  return data;
};
