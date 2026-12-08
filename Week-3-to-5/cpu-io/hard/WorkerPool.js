class WorkerPool {
  constructor(limit, maxQueue) { this.limit = Math.max(1, Number(limit) || 1); this.maxQueue = Math.max(0, Number(maxQueue) || 0); this.queue = []; this.active = 0; }
  enqueue(task) { if (this.queue.length >= this.maxQueue) return Promise.reject(new Error('WorkerPool queue is full')); return new Promise((resolve,reject) => { this.queue.push({task,resolve,reject}); this.run(); }); }
  run() { while (this.active < this.limit && this.queue.length) { const item = this.queue.shift(); this.active++; Promise.resolve().then(item.task).then(item.resolve,item.reject).finally(() => { this.active--; this.run(); }); } }
}
module.exports = WorkerPool;
