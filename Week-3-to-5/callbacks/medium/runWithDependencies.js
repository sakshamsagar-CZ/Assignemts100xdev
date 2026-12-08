function runWithDependencies(tasks, finalCallback) {
  const byId = new Map(tasks.map(task => [task.id, task])); const results = {}; const pending = new Set(tasks.map(task => task.id)); let running = 0, failed = false;
  const finish = () => { if (failed) return; if (!pending.size && running === 0) return finalCallback(null, results); let started = false; for (const id of [...pending]) { const task = byId.get(id); if (task.deps.every(dep => Object.prototype.hasOwnProperty.call(results, dep))) { pending.delete(id); running++; started = true; let called = false; try { task.run((error, value) => { if (called || failed) return; called = true; running--; if (error) { failed = true; return finalCallback(error); } results[id] = value; finish(); }); } catch (error) { failed = true; finalCallback(error); } } } if (!started && running === 0 && pending.size) { failed = true; finalCallback(new Error('Circular or missing task dependency')); } };
  finish();
}
module.exports = runWithDependencies;
