class CallbackPool {
  constructor(limit) { this.limit = Math.max(1, Number(limit) || 1); this.active = 0; this.queue = []; }
  run(task, onComplete) { this.queue.push({ task, onComplete }); this._next(); }
  _next() { while (this.active < this.limit && this.queue.length) { const { task, onComplete } = this.queue.shift(); this.active++; let called = false; const done = (...args) => { if (called) return; called = true; this.active--; if (onComplete) onComplete(...args); this._next(); }; try { task(done); } catch (error) { done(error); } } }
}
module.exports = CallbackPool;
