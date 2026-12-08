function withCleanup(fn, cleanup) { return async (...args) => { try { return await fn(...args); } finally { await cleanup(); } }; }
module.exports = withCleanup;
