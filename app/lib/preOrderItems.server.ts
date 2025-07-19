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

type PreOrderLineItemsType = {
  variantId: DraftOrderItemType['variantId'];
  qty: number;
  requestedDate: Date;
};

type PreOrderItemType = {
  orderWindowStartDate: PreorderSingleRequestType['startDate'];
  orderWindowLabel: PreorderSingleRequestType['windowLabel'];
  customer: CustomerResponseType['customer'];
  orderTags: string[];
  items: PreOrderLineItemsType[];
};

type PreOrderItemTagsType = (orderItems: PreOrderItemsType) => string[];

export const getPreOrderItemTags = (
  { customer: { sapAccountId } }: CustomerResponseType,
  modelYear: VariantModelYearType,
  orderWindowLabel: string,
): PreOrderItemTagsType => {
  const yearModels = new Set<string>();
  return (orderItems: PreOrderItemsType) => {
    for (const vId of orderItems.keys()) {
      if (!modelYear.variants[vId]) {
        continue;
      }

      yearModels.add(modelYear.variants[vId].modelYear);
    }

    if (!yearModels.size) {
      return [];
    }

    return [...yearModels.values()].reduce((acc, next) => {
      const label = [LABEL_PREORDER, sapAccountId, next, orderWindowLabel].join(
        '-',
      );
      acc.push(label);

      return acc;
    }, [] as string[]);
  };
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

const getRequestedTags = (
  items: DraftOrderItemType[],
  fnTags: (item: DraftOrderItemType) => string[],
) => {
  const tags = items.reduce((acc, next) => {
    const tags = fnTags(next);
    return acc.union(new Set(tags));
  }, new Set<string>());

  return [...tags.values()];
};

export const getPreOrderItems = (
  customerData: CustomerResponseType,
  modelYear: VariantModelYearType,
  request: PreOrderRequestType,
) => {
  return request.reduce(
    (acc, next) => {
      const rKey = formatISO(next.startDate);
      const fnRequstedItems = getMonthlyRequestedItems(
        next.startDate,
        Number(customerData.customer.preOrderPriority),
      );
      const fnRequstedTags = getPreOrderItemTags(
        customerData,
        modelYear,
        next.windowLabel,
      );
      acc[rKey] = {
        customer: customerData.customer,
        orderWindowStartDate: next.startDate,
        orderWindowLabel: next.windowLabel,
        orderTags: getRequestedTags(next.items, (dItem: DraftOrderItemType) =>
          fnRequstedTags(fnRequstedItems(dItem)),
        ),
        items: getRequestesItems(next.items, fnRequstedItems),
      };

      return acc;
    },
    {} as Record<string, PreOrderItemType>,
  );
};
