import { type LoaderFunctionArgs } from '@remix-run/node';
import { authenticate } from 'app/shopify.server';
import { authCustomerFromRequest } from 'app/preOrderAuth.server';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.public.appProxy(request);
  if (!admin) {
    throw Response.json('Unauthorized', { status: 401 });
  }

  const customerGid = authCustomerFromRequest(request);
  const url = new URL(request.url);
  const params = Object.fromEntries(url.searchParams.entries());

  return {
    customerGid,
    params,
    initialQuantities: {
      'gid://shopify/ProductVariant/43422804475983': { W1: 2, W3: 1 },
      'gid://shopify/ProductVariant/43422804508751': { W2: 3, W3: 4 },
      'gid://shopify/ProductVariant/43422804541519': { W1: 5, W2: 6, W3: 7 },
    },
  };
};
