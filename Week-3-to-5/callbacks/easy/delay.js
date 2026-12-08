function delay(ms, value, callback) { setTimeout(() => callback(null, value), Math.max(0, ms)); }
module.exports = delay;
