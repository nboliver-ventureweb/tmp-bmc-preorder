export function getDefaultFormValues(initialData) {
  if (!initialData || !initialData.products) {
    return {};
  }
  const variants = initialData.products.flatMap((product) => product.variants);

  const initialQuantities: FormValues = {};

  for (const variant of variants) {
    const windowQuantities: VariantQuantities = {} as VariantQuantities;
    for (const window of orderWindows) {
      windowQuantities[window] = 0;
    }
    initialQuantities[variant.id] = windowQuantities;
  }

  return initialQuantities;
}
