class DynamicPriorityQueue {
  constructor(concurrency) { this.limit = Math.max(1, Number(concurrency) || 1); this.active = 0; this.queue = []; this.sequence = 0; }
  setLimit(value) { this.limit = Math.max(1, Number(value) || 1); this.runNext(); }
  add(task, priority = 0, onComplete = () => {}) { this.queue.push({ task, priority, onComplete, sequence: this.sequence++ }); this.runNext(); }
  runNext() { while (this.active < this.limit && this.queue.length) { this.queue.sort((a,b) => b.priority - a.priority || a.sequence - b.sequence); const item = this.queue.shift(); this.active++; let called = false; const done = (...args) => { if (called) return; called = true; this.active--; item.onComplete(...args); this.runNext(); }; try { item.task(done); } catch (error) { done(error); } } }
}
module.exports = DynamicPriorityQueue;
