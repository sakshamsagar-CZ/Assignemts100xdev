class TimeSlicedScheduler {
  constructor() { this.tasks = []; }
  schedule(task) { this.tasks.push(task); }
  async run() { const tasks = this.tasks.splice(0); for (let i = 0; i < tasks.length; i++) { await tasks[i](); if (i < tasks.length - 1) await new Promise(resolve => setTimeout(resolve, 0)); } }
}
module.exports = TimeSlicedScheduler;
