import * as z from 'zod/v4';
import { MetafieldOwnerType } from '../types/admin.types.d';
import { type GetCustomerQuery } from '../types/admin.generated.d';

export const MetafieldSchema = z.object({
  key: z.string(),
  namespace: z.string(),
  type: z.string(),
  ownerType: z.enum(MetafieldOwnerType),
  value: z.string(),
  jsonValue: z.json(),
});

export type MetafieldType = z.infer<typeof MetafieldSchema>;
export type CustomerQueryType = NonNullable<GetCustomerQuery['customer']>;
