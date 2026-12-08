class PriorityMutex {
  constructor() { this.queue = []; this.locked = false; this.sequence = 0; }
  _getAgedPriority(waiter) { return waiter.priority + Math.floor((Date.now() - waiter.enqueuedAt) / 5000); }
  lock(task, basePriority = 0) { return new Promise((resolve, reject) => { this.queue.push({ task, priority: basePriority, enqueuedAt: Date.now(), sequence: this.sequence++, resolve, reject }); this._next(); }); }
  async _execute(task, resolve, reject) { try { resolve(await task()); } catch (error) { reject(error); } finally { this.locked = false; this._next(); } }
  _next() { if (this.locked || !this.queue.length) return; this.queue.sort((a,b) => this._getAgedPriority(b) - this._getAgedPriority(a) || a.sequence - b.sequence); const next = this.queue.shift(); this.locked = true; this._execute(next.task, next.resolve, next.reject); }
}
module.exports = PriorityMutex;
