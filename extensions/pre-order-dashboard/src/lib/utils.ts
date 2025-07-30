export function allUnique<T>(array: T[]): boolean {
  const uniqueValues = new Set(array);
  return uniqueValues.size === array.length;
}
