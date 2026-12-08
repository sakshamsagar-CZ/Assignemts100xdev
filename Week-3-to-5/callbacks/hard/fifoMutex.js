class Mutex {
  constructor() { this.locked = false; this.queue = []; }
  lock(task, onComplete = () => {}) { this.queue.push({ task, onComplete }); this._release(); }
  _release() { if (this.locked || !this.queue.length) return; this.locked = true; const { task, onComplete } = this.queue.shift(); let called = false; const done = (...args) => { if (called) return; called = true; onComplete(...args); this.locked = false; this._release(); }; try { task(done); } catch (error) { done(error); } }
}
module.exports = Mutex;
