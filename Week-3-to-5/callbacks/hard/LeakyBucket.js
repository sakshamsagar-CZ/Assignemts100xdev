class LeakyBucket {
  constructor(capacity, leakRateMs) {
    this.capacity = Math.max(1, capacity);
    this.leakRateMs = Math.max(0, leakRateMs);
    this.queue = [];
    this.processing = false;
    this.nextAllowedAt = 0;
    this.timer = null;
  }

  add(task, onComplete = () => {}) {
    if (this.queue.length + (this.processing ? 1 : 0) >= this.capacity) {
      return onComplete(new Error('Rate Limit Exceeded'));
    }
    this.queue.push({ task, onComplete });
    this._process();
  }

  _process() {
    if (this.processing || this.timer || !this.queue.length) return;
    const wait = Math.max(0, this.nextAllowedAt - Date.now());
    if (wait > 0) {
      this.timer = setTimeout(() => { this.timer = null; this._process(); }, wait);
      return;
    }
    const { task, onComplete } = this.queue.shift();
    this.processing = true;
    this.nextAllowedAt = Date.now() + this.leakRateMs;
    let called = false;
    const done = (...args) => {
      if (called) return;
      called = true;
      onComplete(...args);
      this.processing = false;
      this._process();
    };
    try { task(done); } catch (error) { done(error); }
  }
}
module.exports = LeakyBucket;
