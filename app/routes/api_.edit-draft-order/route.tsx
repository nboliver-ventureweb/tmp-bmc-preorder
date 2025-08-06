import {
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from '@remix-run/node';
import { authenticate } from '../../shopify.server';
import {
  authCustomerFromRequest,
  type CustomerResponseType,
} from '../../api/admin/fetchPreorderCustomer.server';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from '../../lib/httpUtils.server';
import { PreOrderRequestSchema, DraftOrderLoaderQuerySchema } from '../../lib/schemas';
import { getPreOrderItems } from 'app/lib/preOrderItems';
import {
  getDraftOrderInputParams,
  getPreOrderDraftOrderInputs,
  saveDraftOrder,
  saveDraftOrderGen,
} from 'app/api/admin/mutPreorderDraftOrderEdit.server';
import {
  type DraftOrdersByTagsType,
  fetchDraftOrderByPreorderTags,
} from 'app/api/admin/fetchDraftOrdersByQuery.server';
import { getDraftOrderActions } from 'app/lib/draftOrders';
import { getDraftOrderTagAction } from 'app/lib/preOrderTags';
import { getDraftOrderQueryParams } from 'app/lib/loaderParams';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.public.appProxy(request);
  if (!admin) {
    throw Response.json('Unauthorized', { status: 401 });
  }

  const customerGid = await authCustomerFromRequest(admin, request);
  if (customerGid.status == 'failure') {
    throw (customerGid as ApiErrorResponseType).asResponse();
  }

  let parsedQueryParams = null;
  try {
    parsedQueryParams = DraftOrderLoaderQuerySchema.parse(getDraftOrderQueryParams(request));
  } catch(err) {
    //TODO - Discuss with Nic. We can return zod formatted errors.
    throw apiErrorResponse(err as Error).asResponse();
  }

  return {
    customerGid,
    params: parsedQueryParams,
    initialQuantities: {
      'gid://shopify/ProductVariant/43422804475983': { W1: 2, W3: 1 },
      'gid://shopify/ProductVariant/43422804508751': { W2: 3, W3: 4 },
      'gid://shopify/ProductVariant/43422804541519': { W1: 5, W2: 6, W3: 7 },
    },
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== 'POST') {
    throw Response.json('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'POST' },
    });
  }

  const { admin } = await authenticate.public.appProxy(request);
  if (!admin) {
    throw Response.json('Unauthorized', { status: 401 });
  }

  const customerGid = await authCustomerFromRequest(admin, request);
  if (customerGid.status == 'failure') {
    throw (customerGid as ApiErrorResponseType).asResponse();
  }

  const payload = await request.json();
  let parsedPayload = null;
  try {
    parsedPayload = PreOrderRequestSchema.parse(payload);
  } catch (err) {
    //TODO - Discuss with Nic. May need to return ZodError.issues json.

    //Avoid triggering the error boundary.
    return apiErrorResponse(new Error('Invalid request payload.')).asJson();
  }

  const existingDraftOrders = await fetchDraftOrderByPreorderTags(
    admin,
    customerGid as CustomerResponseType,
    parsedPayload,
  );
  // Treat the failed api response as a list of empty nodes which will create a new draft order.
  // TODO - Discuss with Nic. May need to handle it as a error response.
  const draftItems =
    existingDraftOrders.status !== 'failure'
      ? (existingDraftOrders as DraftOrdersByTagsType)
      : ({ draftOrders: [], status: 'success' } as DraftOrdersByTagsType);
  const draftPreOrders = getDraftOrderActions(
    getDraftOrderTagAction(draftItems),
    getPreOrderItems(customerGid as CustomerResponseType, parsedPayload),
  );
  const saveDraftsGen = saveDraftOrderGen(
    admin,
    draftPreOrders,
    getDraftOrderInputParams(getPreOrderDraftOrderInputs()),
  );
  const saveDraftOrderResponse = await saveDraftOrder(
    saveDraftsGen,
    draftPreOrders,
  );

  if (saveDraftOrderResponse.status === 'failure') {
    return (saveDraftOrderResponse as ApiErrorResponseType).asJson();
  }

  return saveDraftOrderResponse;
};
