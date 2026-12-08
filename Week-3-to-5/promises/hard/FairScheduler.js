class FairScheduler {
  constructor(agingFactor = 1) { this.agingFactor = agingFactor; this.queue = []; this.sequence = 0; }
  schedule(task, priority = 0) { this.queue.push({ task, priority, queuedAt: Date.now(), sequence: this.sequence++ }); }
  async run() { while (this.queue.length) { this.queue.sort((a,b) => { const pa=a.priority+(Date.now()-a.queuedAt)*this.agingFactor; const pb=b.priority+(Date.now()-b.queuedAt)*this.agingFactor; return pb-pa || a.sequence-b.sequence; }); const {task}=this.queue.shift(); await task(); } }
}
module.exports = FairScheduler;
