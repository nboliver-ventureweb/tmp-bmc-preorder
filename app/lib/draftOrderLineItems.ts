import { addMonths, startOfMonth, isEqual } from 'date-fns';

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
