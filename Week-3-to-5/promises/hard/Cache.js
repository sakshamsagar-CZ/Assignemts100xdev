class Cache {
  constructor(ttl = 5000) { this.ttl = ttl; this.entries = new Map(); this.refreshThreshold = Math.min(1000, ttl * 0.2); }
  async get(key, fetcher) {
    const now = Date.now(); const entry = this.entries.get(key);
    if (entry?.promise) return entry.promise;
    if (entry && entry.expiresAt > now) {
      if (entry.expiresAt - now <= this.refreshThreshold && !entry.refreshing) { entry.refreshing = true; Promise.resolve().then(fetcher).then(value => this.entries.set(key, { value, expiresAt: Date.now() + this.ttl }), () => { const current = this.entries.get(key); if (current) current.refreshing = false; }); }
      return entry.value;
    }
    const promise = Promise.resolve().then(fetcher); this.entries.set(key, { promise, expiresAt: Infinity });
    try { const value = await promise; this.entries.set(key, { value, expiresAt: Date.now() + this.ttl }); return value; }
    catch (error) { this.entries.delete(key); throw error; }
  }
}
module.exports = Cache;
