class WeightedRateLimiter {
  constructor(limit, windowMs) { this.limit = limit; this.windowMs = windowMs; this.usage = []; this.queue = []; this.timer = null; }
  _prune() { const now = Date.now(); this.usage = this.usage.filter(entry => now - entry.time < this.windowMs); }
  _processQueue() {
    clearTimeout(this.timer); this.timer = null; this._prune();
    while (this.queue.length && this.usage.reduce((sum, entry) => sum + entry.weight, 0) + this.queue[0].weight <= this.limit) {
      const request = this.queue.shift(); this.usage.push({ time: Date.now(), weight: request.weight }); this._execute(request); this._prune();
    }
    if (this.queue.length && this.usage.length) { const wait = Math.max(0, this.windowMs - (Date.now() - this.usage[0].time)); this.timer = setTimeout(() => this._processQueue(), wait + 1); }
  }
  async _execute(request) { try { request.resolve(await request.fn()); } catch (error) { request.reject(error); } }
  request(fn, weight = 1) { if (!Number.isFinite(weight) || weight <= 0 || weight > this.limit) return Promise.reject(new Error('Request weight exceeds limit')); return new Promise((resolve,reject) => { this.queue.push({ fn, weight, resolve, reject }); this._processQueue(); }); }
}
module.exports = WeightedRateLimiter;
