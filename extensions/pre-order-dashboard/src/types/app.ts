import type { fetchCollection } from '../hooks/useProducts';

export type AppSettings = {
  collectionHandle: string;
  dates: Record<string, { start: Date | null; end: Date | null }>;
};

export type InitialDataType = Awaited<
  ReturnType<typeof fetchCollection>
> | null;
