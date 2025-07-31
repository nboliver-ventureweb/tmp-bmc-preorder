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
import { PreOrderRequestSchema } from '../../lib/schemas';
import { getPreOrderItems } from 'app/lib/preOrderItems';
import {
  getModelYearFromRequest,
  type VariantModelYearType,
} from 'app/api/admin/fetchVariantModelYear.server';
import { createDraftOrder } from 'app/api/admin/mutPreorderDraftOrderEdit.server';
import {
  DraftOrdersByTagsType,
  fetchDraftOrderByPreorderTags,
} from 'app/api/admin/fetchDraftOrdersByQuery.server';
import { getDraftOrderActions } from 'app/lib/draftOrders';
import { getDraftOrderTagAction } from 'app/lib/preOrderTags';

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.public.appProxy(request);
  if (!admin) {
    throw Response.json('Unauthorized', { status: 401 });
  }

  const customerGid = await authCustomerFromRequest(admin, request);
  if (customerGid.status == 'failure') {
    throw (customerGid as ApiErrorResponseType).asResponse();
  }

  // TESTING Payload.
  const testPayload = PreOrderRequestSchema.parse([
    {
      startDate: '2025-01-01',
      windowLabel: 'W1',
      productModelYear: '2024',
      items: [
        {
          variantId: '46719279923387',
          qty: 1,
        },
        {
          variantId: '46719279956155',
          qty: 2,
        },
        {
          variantId: '46719279988923',
          qty: 10,
        },
      ],
    },
    {
      startDate: '2025-07-01',
      windowLabel: 'W2',
      productModelYear: '2025',
      items: [
        {
          variantId: '46719279923387',
          qty: 6,
        },
        {
          variantId: '46761017868475',
          qty: 2,
        },
        {
          variantId: '46719279988923',
          qty: 4,
        },
      ],
    },
  ]);

  /*const modelYears = await getModelYearFromRequest(admin, testPayload);
  if (modelYears.status === 'failure') {
    throw (modelYears as ApiErrorResponseType).asResponse();
  }*/

  // return testPayload;

  /* return getPreOrderItems(
    customerGid as CustomerResponseType,
    modelYears as VariantModelYearType,
    testPayload,
  ); */
  return {
    testPayload,
    items: getPreOrderItems(customerGid as CustomerResponseType, testPayload),
  };
  // End TESTING Payload.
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

  // TESTING.
  const preOrderItems = getPreOrderItems(
    customerGid as CustomerResponseType,
    parsedPayload,
  );
  /*const firstKey = Object.keys(preOrderItems)[1];
  const firstItem = preOrderItems[firstKey];
  const result = await createDraftOrder(admin, firstItem);
  if (result.status == 'failure') {
    return (result as ApiErrorResponseType).asJson();
  }*/

  const draftOrders = await fetchDraftOrderByPreorderTags(
    admin,
    customerGid as CustomerResponseType,
    parsedPayload,
  );
  const draftItems =
    draftOrders.status !== 'failure'
      ? (draftOrders as DraftOrdersByTagsType)
      : ({ draftOrders: [], status: 'success' } as DraftOrdersByTagsType);
  const dItems = getDraftOrderActions(getDraftOrderTagAction(draftItems), preOrderItems);
  //END TESTING.

  return dItems;
};
