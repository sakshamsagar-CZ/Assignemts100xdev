function createIdempotentExecutor() { const inFlight = new Map(); return (key, task) => { if (inFlight.has(key)) return inFlight.get(key); const promise = Promise.resolve().then(task); inFlight.set(key, promise); const clear = () => { if (inFlight.get(key) === promise) inFlight.delete(key); }; promise.then(clear, clear); return promise; }; }
module.exports = createIdempotentExecutor;
