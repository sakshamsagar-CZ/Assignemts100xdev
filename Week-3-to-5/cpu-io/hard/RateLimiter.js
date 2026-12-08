class RateLimiter {
  constructor(limit, windowMs) {
    this.limit = Math.max(1, Number(limit) || 1);
    this.windowMs = Math.max(0, Number(windowMs) || 0);
    this.timestamps = [];
    this.tail = Promise.resolve();
  }

  throttle(task) {
    const execute = async () => {
      while (true) {
        const now = Date.now();
        this.timestamps = this.timestamps.filter(time => now - time < this.windowMs);
        if (this.timestamps.length < this.limit) break;
        const wait = Math.max(0, this.windowMs - (now - this.timestamps[0]));
        await new Promise(resolve => setTimeout(resolve, wait));
      }
      this.timestamps.push(Date.now());
      return task();
    };
    const result = this.tail.then(execute);
    this.tail = result.catch(() => {});
    return result;
  }
}
module.exports = RateLimiter;
