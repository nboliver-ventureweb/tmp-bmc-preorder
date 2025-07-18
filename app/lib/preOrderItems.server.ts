import { type CustomerResponseType } from 'app/api/admin/fetchPreorderCustomer.server';
import { type VariantModelYearType } from 'app/api/admin/fetchVariantModelYear.server';
import {
  type PreOrderItemsType,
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

export const getPreOrderItemTags = (
  { customer: { sapAccountId } }: CustomerResponseType,
  modelYear: VariantModelYearType,
  orderItems: PreOrderItemsType,
  orderWindowLabel: string,
) => {
  const yearModels = new Set<string>();
  for (const vId of orderItems.keys()) {
    if (!modelYear.variants[vId]) {
      continue;
    }

    yearModels.add(vId);
  }

  if (!yearModels.size) {
    return [];
  }

  return [...yearModels.values()].reduce((acc, next) => {
    const label = [LABEL_PREORDER, sapAccountId, next, orderWindowLabel].join(
      '-',
    );
    acc.push([label]);

    return acc;
  }, [] as string[][]);
};

type PreOrderLineItemsType = {
  variantId: DraftOrderItemType['variantId'];
  qty: number;
  requestedDate: Date;
};

type PreOrderItemType = {
  orderWindowStartDate: PreorderSingleRequestType['startDate'];
  orderWindowLabel: PreorderSingleRequestType['windowLabel'];
  customer: CustomerResponseType['customer'];
  items: PreOrderLineItemsType[];
};

const getMonthlyRequestedItems =
  (date: Date, priority: number) => (item: DraftOrderItemType) =>
    getRequestedLineItems(
      getMonthlyOrderWindowRequestParams(
        monthlyOrderRange(date),
        item,
        priority,
      ),
    );

export const getPreOrderItems = (
  { customer }: CustomerResponseType,
  request: PreOrderRequestType,
) => {
  const getRequestesItems = (
    items: DraftOrderItemType[],
    fnRequstedItems: (item: DraftOrderItemType) => PreOrderItemsType,
  ) =>
    items.reduce((acc, next) => {
      const mData = fnRequstedItems(next);
      for (const [variantId, rItem] of mData) {
        for (const sItem of rItem.items) {
          const result = {
            variantId,
            qty: sItem.slot.getSlotQty(rItem.totalQty),
            totalQty: rItem.totalQty,
            requestedDate: sItem.requestedDate(sItem.slot.slotDate),
          };
          acc.push(result);
        }
      }

      return acc;
    }, [] as PreOrderLineItemsType[]);

  return request.reduce(
    (acc, next) => {
      const rKey = formatISO(next.startDate);
      const fnRequstedItems = getMonthlyRequestedItems(
        next.startDate,
        Number(customer.preOrderPriority),
      );
      acc[rKey] = {
        customer,
        orderWindowStartDate: next.startDate,
        orderWindowLabel: next.windowLabel,
        items: getRequestesItems(next.items, fnRequstedItems),
      };

      return acc;
    },
    {} as Record<string, PreOrderItemType>,
  );
};
