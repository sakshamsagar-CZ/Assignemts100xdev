class Semaphore {
  constructor(max) { this.max = Math.max(1, Number(max) || 1); this.available = this.max; this.waiters = []; }
  acquire() { if (this.available > 0) { this.available--; return Promise.resolve(); } return new Promise(resolve => this.waiters.push(resolve)); }
  release() { const next = this.waiters.shift(); if (next) next(); else this.available = Math.min(this.max, this.available + 1); }
  async run(task) { await this.acquire(); try { return await task(); } finally { this.release(); } }
}
module.exports = Semaphore;
