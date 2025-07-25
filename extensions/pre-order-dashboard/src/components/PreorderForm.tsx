import { useForm, FormProvider, type SubmitHandler } from 'react-hook-form';
import { ProductTable } from './ProductTable';
import { useEffect } from 'react';
import type { InitialDataType } from '../types/app';
import type { Product } from '../types/storefront';
import { orderWindowLabels } from '../lib/constants';
import { useApp } from '../hooks/useApp';

type PreorderFormProps = {
  initialData: InitialDataType;
  products: Product[];
};

type OrderWindow = (typeof orderWindowLabels)[number];

type VariantQuantities = {
  [orderWindow in OrderWindow]: number;
};

// TODO: add ZOD
type FormValues = {
  [variantId: string]: VariantQuantities;
};

// TODO inject initial quantity values from existing draft orders
const getDefaultFormValues = (initialData: InitialDataType): FormValues => {
  if (!initialData || !initialData.products) {
    return {};
  }
  const variants = initialData.products.flatMap((product) => product.variants);

  const initialQuantities: FormValues = {};

  for (const variant of variants) {
    const windowQuantities: VariantQuantities = {} as VariantQuantities;
    // TODO: should use windowLabels from AppContext?
    for (const window of orderWindowLabels) {
      windowQuantities[window] = 0;
    }
    initialQuantities[variant.id] = windowQuantities;
  }

  return initialQuantities;
};

export function PreorderForm({ initialData, products }: PreorderFormProps) {
  const formMethods = useForm<FormValues>();
  const { orderWindows } = useApp();

  const { handleSubmit, reset } = formMethods;

  // Reset form with default values when initialData changes, otherwise values will be undefined
  useEffect(() => {
    const defaultValues = getDefaultFormValues(initialData);
    reset(defaultValues);
  }, [initialData, reset]);

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    const variantsWithValues = Object.entries(data).filter(
      ([variantId, quantities]) => {
        return Object.values(quantities).some(
          (quantity) => quantity !== undefined && quantity > 0,
        );
      },
    );

    const windowOrders = orderWindows
      .map(({ windowLabel, start }) => {
        const items = variantsWithValues
          .map(([variantId, quantities]) => {
            const qty = quantities[windowLabel];
            if (qty !== undefined && qty > 0) {
              return { variantId, qty };
            }
            return null;
          })
          .filter(Boolean);

        if (items.length === 0) return null;

        return {
          startDate: start,
          windowLabel,
          items,
        };
      })
      .filter(Boolean);

    console.log(windowOrders);
  };

  return (
    <FormProvider {...formMethods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <ProductTable products={products} />
        <input type="submit" />
      </form>
    </FormProvider>
  );
}
