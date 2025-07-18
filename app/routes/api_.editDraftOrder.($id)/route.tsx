import {
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from '@remix-run/node';
import { authenticate } from '../../shopify.server';
import { authCustomerFromRequest } from '../../api/admin/fetchPreorderCustomer.server';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from '../../lib/httpUtils.server';
import { PreOrderRequestSchema } from '../../lib/schemas';
import {
  getRequestedLineItems,
  getMonthlyOrderWindowRequestParams,
  monthlyOrderRange,
} from '../../lib/draftOrderLineItems';
import { fetchModelYearByVariantIds } from 'app/api/admin/fetchVariantModelYear.server';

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

  // return fetchModelYearByVariantIds(admin, ['gid://shopify/ProductVariant/46719279923387', 'gid://shopify/ProductVariant/46761017868475']);
  return customerGid;

  /* const mDateRange = testPayload.map(({ startDate, items }) => {
    return items.map((item) => {
      const result = {};
      const mData = getRequestedLineItems(
        getMonthlyOrderWindowRequestParams(
          monthlyOrderRange(startDate),
          item,
          75,
        ),
      );
      for (const [k, v] of mData) {
        result[k] = v.items.map(({ slot, requestedDate }) => ({
          qty: slot.getSlotQty(v.totalQty),
          lineItemDate: requestedDate(slot.slotDate),
        }));
      }

      return result;
    });
  });

  return { testPayload, mDateRange }; */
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
    return apiErrorResponse(new Error('Invalid request payload.'));
  }

  return parsedPayload;
};
