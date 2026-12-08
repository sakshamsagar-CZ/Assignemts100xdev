class Scheduler {
  constructor() { this.queue = []; this.sequence = 0; }
  schedule(task, priority = 0) { this.queue.push({ task, priority, sequence: this.sequence++ }); }
  run(onAllFinished = () => {}) { this.queue.sort((a,b) => b.priority - a.priority || a.sequence - b.sequence); const tasks = this.queue.splice(0); let index = 0; const next = error => { if (error) return onAllFinished(error); if (index >= tasks.length) return onAllFinished(null); const task = tasks[index++].task; try { task(next); } catch (err) { next(err); } }; next(null); }
}
module.exports = Scheduler;
