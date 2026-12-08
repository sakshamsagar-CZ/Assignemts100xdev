// Merge two objects; properties from the second object take precedence.
export function mergeObjects<T extends object, U extends object>(first: T, second: U): T & U {
  return { ...first, ...second };
}
