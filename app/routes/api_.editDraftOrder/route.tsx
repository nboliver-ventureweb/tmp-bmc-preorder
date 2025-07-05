import { type LoaderFunctionArgs } from '@remix-run/node';
import { authenticate } from 'app/shopify.server';
import { authCustomerFromRequest } from 'app/preOrderAuth.server';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.public.appProxy(request);
  if (!admin) {
    throw Response.json('Unauthorized', { status: 401 });
  }

  const customerGid = await authCustomerFromRequest(admin, request);

  return { customerGid };
};
