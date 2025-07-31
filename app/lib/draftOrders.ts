import { type PreOrderItemType } from './preOrderItems';
import {
  type DraftOrderTagActionType,
  type DraftOrderTagActionResult,
} from './preOrderTags';

export type DraftPreOrderType = DraftOrderTagActionResult & {
  preOrder: PreOrderItemType;
};

export const getDraftOrderActions = (
  actionType: DraftOrderTagActionType,
  preOrderItems: Record<string, PreOrderItemType>,
): Record<string, DraftPreOrderType> =>
  Object.keys(preOrderItems).reduce(
    (acc, next) => {
      const { orderTag } = preOrderItems[next];
      const actionResult = actionType(orderTag);
      acc[next] = {
        ...actionResult,
        preOrder: preOrderItems[next],
      };

      return acc;
    },
    {} as Record<string, DraftPreOrderType>,
  );
