import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DRAFT_ORDERS_QUERY_KEY, PROXY_ROUTES } from '../lib/constants';
import { useApp } from './useApp';
import type { AppSettings, PreorderWindow } from '../types/app';
import type { FormValues } from '../types/schema';
import { useToast } from './useToast';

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

async function fetchDraftOrders({
  productModelYear,
  windowLabels,
}: FetchDraftOrdersParams): Promise<FormValues> {
  const response = await fetch(
    `${PROXY_ROUTES.draftOrders}?product_model_year=${productModelYear}&window_labels=${windowLabels.join(',')}`,
  );

  const json = await response.json();

  if (!response.ok) {
    const { error } = json;
    throw new Error(error);
  }

  // TODO: add proper return data once loader is implemented
  console.log('Draft orders fetched successfully:', json);
  return json.initialQuantities || {};
}

async function mutateDraftOrders(windowDataPayload: MutateDraftOrdersPayload) {
  const response = await fetch(PROXY_ROUTES.draftOrders, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(windowDataPayload),
  });

  const json = await response.json();

  if (!response.ok) {
    const { error } = json;
    throw new Error(error);
  }

  console.log('Draft order updated successfully:', json);
  return json;
}

export function useDraftOrdersQuery() {
  const { settings, orderWindows } = useApp();
  const { productModelYear } = settings;
  const windowLabels = orderWindows.map((window) => window.label);

  return useQuery({
    queryKey: [DRAFT_ORDERS_QUERY_KEY, productModelYear, windowLabels],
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
  const toast = useToast();

  return useMutation({
    mutationKey: [DRAFT_ORDERS_QUERY_KEY],
    mutationFn: mutateDraftOrders,
    // Invalidate and refetch draft orders after a successful mutation
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DRAFT_ORDERS_QUERY_KEY] });
      toast.success('Success', 'Draft order updated successfully.');
    },
    onError: (error) => {
      toast.error(
        'Error',
        error.message || 'An error occurred while saving the preorder.',
      );
    },
  });
}
