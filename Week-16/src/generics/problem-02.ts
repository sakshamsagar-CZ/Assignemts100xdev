// Return both values as a strongly typed tuple.
export function createPair<T, U>(first: T, second: U): [T, U] {
  return [first, second];
}
