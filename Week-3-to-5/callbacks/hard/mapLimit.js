function mapLimit(tasks, limit, onAllFinished) {
  if (!tasks.length) return onAllFinished(null, []); const results = new Array(tasks.length); let next = 0, active = 0, completed = 0, failed = false;
  const launch = () => { if (failed) return; if (completed === tasks.length) return onAllFinished(null, results); while (active < Math.max(1, limit) && next < tasks.length) { const index = next++; active++; let called = false; try { tasks[index]((error, value) => { if (called || failed) return; called = true; active--; if (error) { failed = true; return onAllFinished(error); } results[index] = value; completed++; launch(); }); } catch (error) { failed = true; onAllFinished(error); } } }; launch();
}
module.exports = mapLimit;
