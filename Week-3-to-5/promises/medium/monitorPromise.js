function monitorPromise(promise, onHang, thresholdMs) { let settled = false; const timer = setTimeout(() => { if (!settled) onHang(); }, Math.max(0, thresholdMs)); const monitored = Promise.resolve(promise); monitored.then(() => { settled = true; clearTimeout(timer); }, () => { settled = true; clearTimeout(timer); }); return monitored; }
module.exports = monitorPromise;
