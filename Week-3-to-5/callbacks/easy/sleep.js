function sleep(ms, callback) { setTimeout(callback, Math.max(0, ms)); }
module.exports = sleep;
