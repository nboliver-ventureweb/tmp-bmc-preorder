import { type CustomerResponseType } from 'app/api/admin/fetchPreorderCustomer.server';
import { type DraftOrder } from 'app/types/admin.types.d';
import {
  type PreOrderRequestType,
  type PreorderSingleRequestType,
} from './schemas';
import { type DraftOrderActionType, LABEL_PREORDER } from './constants';
import { type DraftOrdersByTagsType } from 'app/api/admin/fetchDraftOrdersByQuery.server';

export type DraftOrderTagCreateAction = {
  action: DraftOrderActionType;
};

export type DraftOrderTagUpdateAction = {
  action: DraftOrderActionType;
  draftOrderId: DraftOrder['id'];
};

export type DraftOrderTagActionResult =
  | DraftOrderTagCreateAction
  | DraftOrderTagUpdateAction;

export type DraftOrderTagActionType = (
  orderTag: string,
) => DraftOrderTagActionResult;

export const getTagFromRequest = (
  customer: CustomerResponseType['customer'],
  { productModelYear, windowLabel }: PreorderSingleRequestType,
) => {
  return `${LABEL_PREORDER}-${customer.companyExternalId}-${productModelYear}-${windowLabel}`;
};

export const getPreOrderTags = (
  customer: CustomerResponseType['customer'],
  items: PreOrderRequestType,
) => [...new Set(items.map((item) => getTagFromRequest(customer, item)))];

export const getDraftOrderTagAction = ({
  draftOrders,
}: DraftOrdersByTagsType): DraftOrderTagActionType => {
  return (orderTag: string) => {
    const result = draftOrders.find(({ tags }) => tags.includes(orderTag));
    if (!result) {
      return {
        action: 'CREATE_DRAFT_ORDER',
      };
    }

    return {
      action: 'UPDATE_DRAFT_ORDER',
      draftOrderId: result.id,
    };
  };
};
