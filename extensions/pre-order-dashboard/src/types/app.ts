import type { fetchCollection } from '../hooks/useProducts';

export interface AppSettings {
  collectionHandle: string;
  productModelYear: string;
  preorderWindowConfiguration: PreorderWindowConfiguration[];
}

export interface PreorderWindowConfiguration {
  adminLabel: string;
  label: string;
  startDate: string;
  endDate: string;
  maximumAddToCartQuantity: number;
}

export interface PreorderWindow extends PreorderWindowConfiguration {
  startDateLabel: string;
  endDateLabel: string;
}

export type InitialDataType = Awaited<
  ReturnType<typeof fetchCollection>
> | null;
