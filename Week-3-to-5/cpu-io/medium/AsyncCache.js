class AsyncCache {
  constructor(ttl = 5000) { this.ttl = ttl; this.cache = new Map(); }
  async get(key, fetcher) {
    const current = this.cache.get(key);
    if (current?.promise) return current.promise;
    if (current && current.expiresAt > Date.now()) return current.value;
    const promise = Promise.resolve().then(fetcher);
    this.cache.set(key, { promise, expiresAt: Infinity });
    try {
      const value = await promise;
      const entry = { value, expiresAt: Date.now() + this.ttl };
      this.cache.set(key, entry);
      const timer = setTimeout(() => { if (this.cache.get(key) === entry && entry.expiresAt <= Date.now()) this.cache.delete(key); }, this.ttl + 1);
      timer.unref?.();
      return value;
    } catch (error) {
      this.cache.delete(key);
      throw error;
    }
  }
}
module.exports = AsyncCache;
