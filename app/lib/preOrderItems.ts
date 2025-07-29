import { type CustomerResponseType } from 'app/api/admin/fetchPreorderCustomer.server';
import {
  getRequestedLineItems,
  monthlyOrderRange,
  getMonthlyOrderWindowRequestParams,
} from './preOrderLineItems';
import { LABEL_PREORDER } from './constants';
import {
  type PreOrderRequestType,
  type PreorderSingleRequestType,
  type DraftOrderItemType,
} from './schemas';
import { formatISO } from 'date-fns';

type OrderLineItemsType = {
  variantId: DraftOrderItemType['variantId'];
  qty: number;
  requestedDate: Date;
};

export type PreOrderItemType = {
  orderWindowStartDate: PreorderSingleRequestType['startDate'];
  orderWindowLabel: PreorderSingleRequestType['windowLabel'];
  customer: CustomerResponseType['customer'];
  orderTags: Array<string>;
  items: Array<OrderLineItemsType>;
};

type PreOrderItemsType = (
  items: DraftOrderItemType[],
) => Array<OrderLineItemsType>;

const getRequestedItems = (
  customer: CustomerResponseType['customer'],
  date: Date,
): PreOrderItemsType => {
  const getRequestedParams = (item: DraftOrderItemType) =>
    getMonthlyOrderWindowRequestParams(
      monthlyOrderRange(date),
      item,
      Number(customer.preOrderPriority),
    );

  return (items: DraftOrderItemType[]) =>
    items.reduce((acc, next) => {
      const mData = getRequestedLineItems(getRequestedParams(next));
      for (const [variantId, rItem] of mData) {
        for (const sItem of rItem.items) {
          const result = {
            variantId,
            qty: sItem.slot.getSlotQty(rItem.totalQty),
            requestedDate: sItem.requestedDate(sItem.slot.slotDate),
          };
          acc.push(result);
        }
      }

      return acc;
    }, [] as OrderLineItemsType[]);
};

const getRequestedTags = (
  customer: CustomerResponseType['customer'],
  windowLabel: PreorderSingleRequestType['windowLabel'],
  items: DraftOrderItemType[],
) => {
  const modelYears = items.reduce((acc, next) => {
    acc.add(next.modelYear);

    return acc;
  }, new Set<string>());

  const tags = [];
  for (const tItem of modelYears) {
    tags.push(
      `${LABEL_PREORDER}-${customer.sapAccountId}-${tItem}-${windowLabel}`,
    );
  }

  return tags;
};

export const getPreOrderItems = (
  customerData: CustomerResponseType,
  request: PreOrderRequestType,
) => {
  return request.reduce(
    (acc, next) => {
      const rKey = formatISO(next.startDate);
      const requestedItem = getRequestedItems(
        customerData.customer,
        next.startDate,
      );
      acc[rKey] = {
        customer: customerData.customer,
        orderWindowStartDate: next.startDate,
        orderWindowLabel: next.windowLabel,
        orderTags: getRequestedTags(
          customerData.customer,
          next.windowLabel,
          next.items,
        ),
        items: requestedItem(next.items),
      };

      return acc;
    },
    {} as Record<string, PreOrderItemType>,
  );
};
