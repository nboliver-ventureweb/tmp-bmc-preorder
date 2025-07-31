import { useForm, FormProvider, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ProductTable } from './ProductTable';
import { useEffect } from 'react';
import type { InitialDataType, PreorderWindow } from '../types/app';
import type { Product } from '../types/storefront';

import { useApp } from '../hooks/useApp';
import type { FormValues, VariantQuantities } from '../types/schema';
import { FormValuesSchema } from '../types/schema';
import { PROXY_ROUTES } from '../lib/constants';

type PreorderFormProps = {
  initialData: InitialDataType;
  products: Product[];
};

// TODO inject initial quantity values from existing draft orders
const getDefaultFormValues = (
  initialData: InitialDataType,
  orderWindows: PreorderWindow[],
): FormValues => {
  if (!initialData || !initialData.products) {
    return {};
  }
  const variants = initialData.products.flatMap((product) => product.variants);

  const initialQuantities: FormValues = {};

  for (const variant of variants) {
    const windowQuantities: VariantQuantities = {} as VariantQuantities;

    for (const window of orderWindows) {
      const { label } = window;
      windowQuantities[label] = 0;
    }
    initialQuantities[variant.id] = windowQuantities;
  }

  return initialQuantities;
};

export function PreorderForm({ initialData, products }: PreorderFormProps) {
  const { orderWindows, settings } = useApp();
  const { productModelYear } = settings;

  const formMethods = useForm<FormValues>({
    resolver: zodResolver(FormValuesSchema),
  });

  const { handleSubmit, reset } = formMethods;

  // Reset form with default values when initialData changes, otherwise values will be undefined
  useEffect(() => {
    const defaultValues = getDefaultFormValues(initialData, orderWindows);
    reset(defaultValues);
  }, [initialData, orderWindows, reset]);

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    console.log('Form submitted with data:', data);

    const payload = orderWindows
      .map(({ label: windowLabel, startDate }) => {
        const items = Object.entries(data)
          .map(([variantId, quantities]) => {
            const qty = quantities[windowLabel];
            if (qty !== undefined) {
              return { variantId, qty };
            }
            return null;
          })
          .filter(Boolean);

        if (items.length === 0) {
          return null;
        }

        return {
          productModelYear,
          startDate,
          windowLabel,
          items,
        };
      })
      .filter(Boolean);

    console.log(payload);

    try {
      const response = await fetch(PROXY_ROUTES.draftOrders, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      console.log('Draft order updated successfully:', result);
    } catch (error) {
      // TODO add user feedback if error occurs
      console.error('Error submitting preorder form:', error);
    }
  };

  return (
    <FormProvider {...formMethods}>
      <form id="PreOrderForm" onSubmit={handleSubmit(onSubmit)}>
        <ProductTable products={products} />
      </form>
    </FormProvider>
  );
}
