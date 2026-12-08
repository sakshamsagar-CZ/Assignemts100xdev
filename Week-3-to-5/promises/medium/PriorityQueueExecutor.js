class PriorityQueueExecutor {
  constructor() { this.queue = []; this.running = false; this.sequence = 0; }
  push(task, priority = 0) { this.queue.push({ task, priority, sequence: this.sequence++ }); if (!this.running) this._run(); }
  async _run() { if (this.running) return; this.running = true; try { while (this.queue.length) { this.queue.sort((a,b) => b.priority - a.priority || a.sequence - b.sequence); const { task } = this.queue.shift(); await task(); } } finally { this.running = false; if (this.queue.length) this._run(); } }
}
module.exports = PriorityQueueExecutor;
