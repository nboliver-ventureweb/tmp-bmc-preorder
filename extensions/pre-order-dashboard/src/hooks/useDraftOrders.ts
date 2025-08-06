import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PROXY_ROUTES } from '../lib/constants';
import { useApp } from './useApp';
import type { AppSettings, PreorderWindow } from '../types/app';
import type { FormValues } from '../types/schema';

type FetchDraftOrdersParams = {
  productModelYear: AppSettings['productModelYear'];
  windowLabels: PreorderWindow['label'][];
};

// TODO: Can this be sourced from the schema types in the api route?
type MutateDraftOrdersPayload = {
  productModelYear: string;
  startDate: string;
  windowLabel: string;
  items: ({
    variantId: string;
    qty: number;
  } | null)[];
}[];

const key = 'draftOrders';

async function fetchDraftOrders({
  productModelYear,
  windowLabels,
}: FetchDraftOrdersParams): Promise<FormValues> {
  const response = await fetch(
    `${PROXY_ROUTES.draftOrders}?product_model_year=${productModelYear}&window_labels=${windowLabels.join(',')}`,
  );

  if (!response.ok) {
    throw new Error('Failed to fetch draft orders: network error');
  }

  const data = await response.json();

  console.log('Draft orders fetched successfully:', data);
  return data.initialQuantities || {};
}

async function mutateDraftOrders(windowDataPayload: MutateDraftOrdersPayload) {
  try {
    const response = await fetch(PROXY_ROUTES.draftOrders, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(windowDataPayload),
    });

    if (!response.ok) {
      throw new Error(`Failed to submit preorder form: ${response.statusText}`);
    }

    const result = await response.json();

    console.log('Draft order updated successfully:', result);
    return result;
  } catch (error) {
    // TODO add user feedback if error occurs
    console.error(error);
  }
}

export function useDraftOrdersQuery() {
  const { settings, orderWindows } = useApp();
  const { productModelYear } = settings;
  const windowLabels = orderWindows.map((window) => window.label);

  return useQuery({
    queryKey: [key, productModelYear, windowLabels],
    queryFn: () =>
      fetchDraftOrders({
        productModelYear,
        windowLabels,
      }),
    placeholderData: (previousData) => previousData,
  });
}

export function useDraftOrdersMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: mutateDraftOrders,
    // Invalidate and refetch draft orders after a successful mutation
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [key] });
    },
  });
}
