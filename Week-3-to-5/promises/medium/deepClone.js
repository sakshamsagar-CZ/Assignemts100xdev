function deepClone(value, map = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (map.has(value)) return map.get(value);
  if (value instanceof Date) return new Date(value.getTime());
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);
  if (value instanceof Map) { const copy = new Map(); map.set(value, copy); for (const [key, item] of value) copy.set(deepClone(key, map), deepClone(item, map)); return copy; }
  if (value instanceof Set) { const copy = new Set(); map.set(value, copy); for (const item of value) copy.add(deepClone(item, map)); return copy; }
  const copy = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  map.set(value, copy);
  for (const key of Reflect.ownKeys(value)) { const descriptor = Object.getOwnPropertyDescriptor(value, key); if ('value' in descriptor) descriptor.value = deepClone(descriptor.value, map); Object.defineProperty(copy, key, descriptor); }
  return copy;
}
module.exports = deepClone;
