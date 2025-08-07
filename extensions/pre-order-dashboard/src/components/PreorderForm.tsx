import { useForm, FormProvider, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ProductTable } from './ProductTable';
import { useEffect } from 'react';
import type { InitialDataType, PreorderWindow } from '../types/app';
import type { Product } from '../types/storefront';

import { useApp } from '../hooks/useApp';
import type { FormValues, VariantQuantities } from '../types/schema';
import { FormValuesSchema } from '../types/schema';
import { useDraftOrdersMutation } from '../hooks/useDraftOrders';

type PreorderFormProps = {
  initialProductData: InitialDataType;
  initialQuantities: FormValues;
  products: Product[];
};

/**
 * `initialProductData` passes in all the products from the collection, in order
 * to set up the default form values. We then augment with the initial quantities
 * from existing draft orders, if any.
 */
const getDefaultFormValues = (
  initialProductData: InitialDataType,
  initialQuantities: FormValues,
  orderWindows: PreorderWindow[],
): FormValues => {
  if (!initialProductData || !initialProductData.products) {
    return {};
  }
  const variants = initialProductData.products.flatMap(
    (product) => product.variants,
  );

  const initialFormValues: FormValues = {};

  for (const variant of variants) {
    const windowQuantities: VariantQuantities = {} as VariantQuantities;

    for (const window of orderWindows) {
      const { label } = window;
      // Set the initial quantity for each variant in each window
      // to the value from initialQuantities, or 0 if not set.
      // This allows us to pre-populate the form with existing draft order quantities.
      windowQuantities[label] = initialQuantities[variant.id]?.[label] || 0;
    }
    initialFormValues[variant.id] = windowQuantities;
  }

  return initialFormValues;
};

export function PreorderForm({
  initialProductData,
  initialQuantities,
  products,
}: PreorderFormProps) {
  const { orderWindows, settings } = useApp();
  const { productModelYear } = settings;
  const mutation = useDraftOrdersMutation();

  const formMethods = useForm<FormValues>({
    resolver: zodResolver(FormValuesSchema),
  });

  const { handleSubmit, reset } = formMethods;

  // Reset form with default values when initialProductData or initialQuantities change.
  // For initialProductData, this happens when the productsQuery first fetches data.
  // For initialQuantities, this happens when the draftOrdersQuery fetches data, and when the
  // query is invalidated after a mutation.
  useEffect(() => {
    const defaultValues = getDefaultFormValues(
      initialProductData,
      initialQuantities,
      orderWindows,
    );
    reset(defaultValues);
  }, [initialProductData, initialQuantities, orderWindows, reset]);

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    const variantsWithValues = Object.entries(data).filter(([, quantities]) => {
      return Object.values(quantities).some(
        (quantity) => quantity !== undefined && quantity > 0,
      );
    });

    const payload = orderWindows.map(({ label: windowLabel, startDate }) => {
      const items = variantsWithValues
        .map(([variantId, quantities]) => {
          const qty = quantities[windowLabel];
          if (qty === undefined || qty === 0) {
            return null;
          }
          return { variantId, qty };
        })
        .filter(Boolean);

      return {
        productModelYear,
        startDate,
        windowLabel,
        items,
      };
    });

    console.log('Draft order create / update payload:', payload);

    await mutation.mutateAsync(payload);
  };

  return (
    <FormProvider {...formMethods}>
      <form id="PreOrderForm" onSubmit={handleSubmit(onSubmit)}>
        <ProductTable products={products} />
      </form>
    </FormProvider>
  );
}
