import * as z from 'zod/v4';
import { UTCDate } from '@date-fns/utc';
import { MetafieldOwnerType } from '../types/admin.types.d';
import { type GetCustomerQuery } from '../types/admin.generated.d';
import { getGIDFromId } from './utils';

const MetafieldSchema = z.object({
  key: z.string(),
  namespace: z.string(),
  type: z.string(),
  ownerType: z.enum(MetafieldOwnerType),
  value: z.string(),
  jsonValue: z.json(),
});

const DraftOrderItemSchema = z.object({
  variantId: z
    .string()
    .pipe(z.transform((val) => getGIDFromId(val, 'ProductVariant'))),
  qty: z.number().nonnegative(),
});
const DraftOrderItemsSchema = z.array(DraftOrderItemSchema);

const PreorderSingleRequestSchema = z.object({
  startDate: z.iso.date().pipe(z.transform((val) => new UTCDate(val))),
  windowLabel: z.string(),
  productModelYear: z.string().nonempty(),
  items: DraftOrderItemsSchema,
});
export const PreOrderRequestSchema = z.array(PreorderSingleRequestSchema);

export type MetafieldType = z.infer<typeof MetafieldSchema>;
export type CustomerQueryType = NonNullable<GetCustomerQuery['customer']>;
export type DraftOrderItemType = z.infer<typeof DraftOrderItemSchema>;
export type PreorderSingleRequestType = z.infer<
  typeof PreorderSingleRequestSchema
>;
export type PreOrderRequestType = z.infer<typeof PreOrderRequestSchema>;
