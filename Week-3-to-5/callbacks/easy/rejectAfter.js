function rejectAfter(ms, callback) { setTimeout(() => callback(new Error(`Rejected after ${ms}ms`), null), Math.max(0, ms)); }
module.exports = rejectAfter;
