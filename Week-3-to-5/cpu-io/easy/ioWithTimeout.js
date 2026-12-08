async function ioWithTimeout(fn, ms) { let timer; try { return await Promise.race([Promise.resolve().then(fn), new Promise((_, reject) => { timer = setTimeout(() => reject('Timeout'), ms); })]); } finally { clearTimeout(timer); } }
module.exports = ioWithTimeout;
