import * as z from 'zod';
import { orderWindowLabels } from '../lib/constants';

const OrderWindowLabelsSchema = z.enum(orderWindowLabels);

export type OrderWindowLabels = z.infer<typeof OrderWindowLabelsSchema>;

// Zod schema for VariantQuantities
export const VariantQuantitiesSchema = z.record(
  OrderWindowLabelsSchema,
  z.number().int().nonnegative(),
);

export type VariantQuantities = z.infer<typeof VariantQuantitiesSchema>;

// Zod schema for FormValues
export const FormValuesSchema = z.record(z.string(), VariantQuantitiesSchema);

export type FormValues = z.infer<typeof FormValuesSchema>;
