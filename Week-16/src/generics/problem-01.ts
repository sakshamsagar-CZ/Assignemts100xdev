// Return the supplied value without changing its inferred type.
export function identity<T>(value: T): T {
  return value;
}
