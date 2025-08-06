import * as z from 'zod/v4';
import { UTCDate } from '@date-fns/utc';
import { type GetCustomerQuery } from '../types/admin.generated.d';
import { getGIDFromId } from './utils';

const DraftOrderItemSchema = z.object({
  variantId: z
    .string()
    .nonempty()
    .pipe(z.transform((val) => getGIDFromId(val, 'ProductVariant'))),
  qty: z.number().nonnegative(),
});
const DraftOrderItemsSchema = z.array(DraftOrderItemSchema);

const PreorderSingleRequestSchema = z.object({
  startDate: z.iso.date().pipe(z.transform((val) => new UTCDate(val))),
  windowLabel: z.string().nonempty(),
  productModelYear: z.string().nonempty(),
  items: DraftOrderItemsSchema,
});
export const PreOrderRequestSchema = z.array(PreorderSingleRequestSchema);

export const DraftOrderLoaderQuerySchema = z.object({
  product_model_year: z.string().nonempty(),
  window_labels: z
    .string()
    .nonempty()
    .pipe(z.transform((val) => val.split(',')))
    .pipe(z.transform((vals) => vals.map((item) => item.trim()))),
});

export type CustomerQueryType = NonNullable<GetCustomerQuery['customer']>;
export type DraftOrderItemType = z.infer<typeof DraftOrderItemSchema>;
export type PreorderSingleRequestType = z.infer<
  typeof PreorderSingleRequestSchema
>;
export type PreOrderRequestType = z.infer<typeof PreOrderRequestSchema>;
export type DraftOrderLoaderQueryType = z.infer<
  typeof DraftOrderLoaderQuerySchema
>;
