function ensureAsync(fn) { return (...args) => Promise.resolve().then(() => fn(...args)); }
module.exports = ensureAsync;
