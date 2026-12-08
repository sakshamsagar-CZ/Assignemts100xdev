async function doubleTry(fn) { try { return await fn(); } catch { return await fn(); } }
module.exports = doubleTry;
