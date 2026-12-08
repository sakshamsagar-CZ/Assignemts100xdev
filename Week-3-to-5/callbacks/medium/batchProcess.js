function batchProcess(items, limit, worker, onComplete) {
  if (!items.length) return onComplete(null, []);
  const results = new Array(items.length); let next = 0, active = 0, finished = 0, failed = false;
  const launch = () => { if (failed) return; if (finished === items.length) return onComplete(null, results); while (active < Math.max(1, limit) && next < items.length) { const index = next++; active++; let called = false; try { worker(items[index], (error, result) => { if (called || failed) return; called = true; active--; if (error) { failed = true; return onComplete(error); } results[index] = result; finished++; launch(); }); } catch (error) { failed = true; onComplete(error); } } };
  launch();
}
module.exports = batchProcess;
