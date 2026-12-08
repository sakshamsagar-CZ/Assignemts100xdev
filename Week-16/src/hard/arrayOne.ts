// Find the minimum value, rejecting an empty input.
export function findMinimumValue(values: number[]): number {
  if (values.length === 0) throw new Error("Array cannot be empty");
  return Math.min(...values);
}
