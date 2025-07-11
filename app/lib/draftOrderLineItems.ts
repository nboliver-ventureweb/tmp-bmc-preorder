import {
  addMonths,
  startOfMonth,
  isEqual,
  startOfDay,
  setDate,
  addMinutes,
} from 'date-fns';

import {
  type DraftOrderItemType,
  type PreorderSingleRequestType,
} from './schemas';

type LineItemSplitQtyType = (qty: number) => number;

type LineItemSlotPositionType = (slotDate: Date) => number;

type OrderWindowRangeType = {
  startDate: Date;
  endDate: Date;
  getRange: () => Array<Date>;
};

type LineItemSlotType = {
  slotPosition: number;
  slotDate: Date;
  getSlotQty: LineItemSplitQtyType;
};

type RequestedDateType = (param: Date) => Date;

type RequestedLineItemType = {
  variantId: DraftOrderItemType['variantId'];
  totalQty: DraftOrderItemType['qty'];
  items: Array<{
    slot: LineItemSlotType;
    requestedDate: RequestedDateType;
  }>;
};

const getSingleUnitQty: LineItemSplitQtyType = (_qty) => 1;
const getMultiUnitQty = (
  splitEven: LineItemSplitQtyType,
  splitOdd: LineItemSplitQtyType,
) => {
  return function (qty) {
    if ((qty - 1) % 2 === 0) {
      return splitEven(qty);
    }

    return splitOdd(qty);
  } as LineItemSplitQtyType;
};

const evenSplitQty: LineItemSplitQtyType = (qty) => (qty - 1) / 2;
const oddSplitQty: LineItemSplitQtyType = (qty) => qty / 2;
const oddSplitByTwoQty: LineItemSplitQtyType = (qty) => (qty - 2) / 2;

export const monthlyOrderRange = (
  dateParam: Date,
  limit = 3,
): OrderWindowRangeType => {
  const startDate = startOfMonth(dateParam);
  const mLimit = limit > 1 ? limit - 1 : 1;
  const endDate = addMonths(startDate, mLimit);

  const getRange = () => {
    const result = [] as Array<Date>;
    let next = startDate;
    do {
      result.push(next);

      next = addMonths(next, 1);
    } while (next <= endDate);

    return result;
  };

  return {
    startDate,
    endDate,
    getRange,
  };
};

export const monthlyOrderRangeByQty = (
  orderRange: OrderWindowRangeType,
  qty: number,
): OrderWindowRangeType => {
  const qtyAbs = Math.abs(qty);

  const getRange = () =>
    qtyAbs <= 2
      ? orderRange.getRange().slice(0, qtyAbs)
      : orderRange.getRange();

  const result = getRange();
  const endDate = result[result.length - 1];

  return {
    startDate: orderRange.startDate,
    endDate,
    getRange,
  };
};

export const getSlotPosition = (
  orderRange: OrderWindowRangeType,
): LineItemSlotPositionType => {
  const getPosition = (sDate: Date) =>
    orderRange.getRange().findIndex((sItem) => isEqual(sDate, sItem));

  return function (slotDate) {
    const position = getPosition(slotDate);

    return position >= 0 ? position + 1 : 1;
  };
};

export const lineItemMonthlySlot = (
  startDate: Date,
  slotParam: LineItemSlotPositionType,
): LineItemSlotType => {
  const slotDate = startOfMonth(startDate);
  const position = slotParam(slotDate);

  const getSlotQty = (qty: number) => {
    switch (position) {
      case 1:
        return getSingleUnitQty(1);
      case 2:
        return getMultiUnitQty(evenSplitQty, oddSplitQty)(qty);
      default:
        return getMultiUnitQty(evenSplitQty, oddSplitByTwoQty)(qty);
    }
  };

  return {
    slotDate,
    slotPosition: position,
    getSlotQty,
  };
};

export const lineItemRequestedDate = (
  lineItemSlot: LineItemSlotType,
): RequestedDateType => {
  return function (orderWindowDate) {
    return startOfDay(setDate(orderWindowDate, lineItemSlot.slotPosition));
  };
};

export const lineItemRequestedDateWithPriority = (
  priority: number,
  requestedDate: RequestedDateType,
): RequestedDateType => {
  return function (orderWindowDate) {
    if (priority < 1) {
      return orderWindowDate;
    }

    return addMinutes(requestedDate(orderWindowDate), priority);
  };
};

export const getRequestedLineItems = (
  {
    startDate,
    priority,
  }: Pick<PreorderSingleRequestType, 'startDate' | 'priority'>,
  { variantId, qty: totalQty }: DraftOrderItemType,
): Map<DraftOrderItemType['variantId'], RequestedLineItemType> => {
  const orderRange = monthlyOrderRangeByQty(
    monthlyOrderRange(startDate),
    totalQty,
  );
  const slotPosition = getSlotPosition(orderRange);

  return orderRange.getRange().reduce(
    (acc, next) => {
      const slot = lineItemMonthlySlot(next, slotPosition);
      const requestedDate = lineItemRequestedDateWithPriority(
        priority,
        lineItemRequestedDate(slot),
      );

      const mEntry =
        acc.get(variantId) ??
        ({ variantId, totalQty } as RequestedLineItemType);
      const { items = [] } = mEntry;
      items.push({
        slot,
        requestedDate,
      });

      acc.set(variantId, { ...mEntry, items });

      return acc;
    },
    new Map() as Map<DraftOrderItemType['variantId'], RequestedLineItemType>,
  );
};
