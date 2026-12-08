// Retry a Promise-returning function exactly once when its first attempt rejects.
function retryOnce(fn) {
  return (...args) => Promise.resolve().then(() => fn(...args)).catch(() => fn(...args));
}
module.exports = retryOnce;
