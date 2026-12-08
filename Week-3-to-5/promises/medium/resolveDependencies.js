async function resolveDependencies(tasks) {
  const keys = Object.keys(tasks || {}); const results = {}; const pending = new Set(keys);
  for (const [key, task] of Object.entries(tasks || {})) for (const dep of task.deps || []) if (!Object.prototype.hasOwnProperty.call(tasks, dep)) throw new Error(`Missing dependency: ${dep}`);
  while (pending.size) {
    const ready = [...pending].filter(key => (tasks[key].deps || []).every(dep => Object.prototype.hasOwnProperty.call(results, dep)));
    if (!ready.length) throw new Error('Circular dependency detected');
    const values = await Promise.all(ready.map(async key => [key, await tasks[key].fn(results)]));
    for (const [key, value] of values) { results[key] = value; pending.delete(key); }
  }
  return results;
}
module.exports = resolveDependencies;
