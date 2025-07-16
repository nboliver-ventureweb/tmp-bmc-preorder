import { type ActionFunctionArgs } from '@remix-run/node';
import { fetchCollection } from 'app/api/storefront/fetchCollection.server';
import { authenticate } from 'app/shopify.server';

export async function action({ request }: ActionFunctionArgs) {
  const { storefront } = await authenticate.public.appProxy(request);

  if (!storefront) {
    throw Response.json('Unauthorized', { status: 401 });
  }

  try {
    const params = await request.json();

    const data = await fetchCollection({
      storefront,
      params,
    });

    return data;
  } catch (error) {
    // TODO: Handle error properly
    console.error(error);
    return null;
  }
}
