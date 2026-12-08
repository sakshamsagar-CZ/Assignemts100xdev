class GuardedAPI {
  constructor() { this.initialized = false; this.initializing = false; this.queue = []; }
  init(initTask) { if (this.initialized || this.initializing) return; this.initializing = true; initTask(error => { this.initializing = false; if (error) { const queued = this.queue.splice(0); queued.forEach(item => item.onComplete(error)); return; } this.initialized = true; this._flush(); }); }
  call(apiFn, onComplete = () => {}) { if (!this.initialized) this.queue.push({ apiFn, onComplete }); else this._execute(apiFn, onComplete); }
  _execute(apiFn, onComplete) { try { apiFn((...args) => onComplete(...args)); } catch (error) { onComplete(error); } }
  _flush() { const queued = this.queue.splice(0); queued.forEach(item => this._execute(item.apiFn, item.onComplete)); }
}
module.exports = GuardedAPI;
