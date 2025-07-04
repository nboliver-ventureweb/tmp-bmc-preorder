import { type LoaderFunctionArgs } from '@remix-run/node';
import { authenticate } from 'app/shopify.server';

export async function loader({ request }: LoaderFunctionArgs) {
  const { storefront } = await authenticate.public.appProxy(request);
  if (!storefront) {
    throw Response.json('Unauthorized', { status: 401 });
  }

  return { storefront: true };
}
