async function measureTime(fn) { const start = performance.now(); try { await fn(); return performance.now() - start; } catch (error) { throw error; } }
module.exports = measureTime;
