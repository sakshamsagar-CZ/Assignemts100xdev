function blockEventLoop(ms) { const end = Date.now() + Math.max(0, ms); while (Date.now() < end) {} }
module.exports = blockEventLoop;
