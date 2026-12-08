function delayResult(value, ms) { return new Promise(resolve => setTimeout(() => resolve(value), Math.max(0, ms))); }
module.exports = delayResult;
