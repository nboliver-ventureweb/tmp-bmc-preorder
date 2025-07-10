import {
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from '@remix-run/node';
import { authenticate } from 'app/shopify.server';
import { authCustomerFromRequest } from 'app/preOrderAuth.server';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from '../../lib/httpUtils.server';
import { PreOrderRequestSchema } from '../../lib/schemas';
import {
  monthlyOrderRange,
  monthlyOrderRangeByQty,
  getSlotPosition,
  lineItemMonthlySlot,
} from '../../lib/draftOrderLineItems';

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
      startDate: '2025-07-01',
      priority: 1,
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
  ]);

  const mDateRange = testPayload.map(({ startDate, items }) => {
    const orderDateRange = monthlyOrderRange(startDate);
    return items.map(({ qty }) => {
      const qtyDateRange = monthlyOrderRangeByQty(orderDateRange, qty);

      return qtyDateRange.getRange().map((dItem) => {
        const lineItemSlot = lineItemMonthlySlot(
          dItem,
          getSlotPosition(qtyDateRange),
        );

        return {
          ...lineItemSlot,
          slotQty: lineItemSlot.getSlotQty(qty),
        };
      });
    });
  });

  // return {customerGid, testPayload, mDateRange};
  return { testPayload, mDateRange };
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
