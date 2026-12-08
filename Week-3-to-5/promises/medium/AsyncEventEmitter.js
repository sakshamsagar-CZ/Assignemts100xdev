class AsyncEventEmitter {
  constructor() { this.listeners = new Map(); }
  on(event, listener) { if (!this.listeners.has(event)) this.listeners.set(event, []); this.listeners.get(event).push(listener); return this; }
  async emit(event, data) { const listeners = this.listeners.get(event) || []; return Promise.allSettled(listeners.map(listener => Promise.resolve().then(() => listener(data)))); }
}
module.exports = AsyncEventEmitter;
