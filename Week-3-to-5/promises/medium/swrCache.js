const cache = new Map();
async function swrCache(key, fetchFn) {
  const cached = cache.get(key);
  if (cached && cached.fetchFn === fetchFn) {
    Promise.resolve().then(fetchFn).then(value => cache.set(key, { value, fetchFn }), () => {});
    return cached.value;
  }
  const value = await fetchFn();
  cache.set(key, { value, fetchFn });
  return value;
}
module.exports = swrCache;
