async function runTaskGraph(tasks) {
  const byId = new Map(tasks.map(task => [task.id, task]));
  if (byId.size !== tasks.length) throw new Error('Duplicate task id');
  for (const task of tasks) for (const dependency of task.dependencies || []) if (!byId.has(dependency)) throw new Error(`Missing dependency: ${dependency}`);
  const results = new Map(); const pending = new Set(byId.keys());
  while (pending.size) {
    const ready = [...pending].filter(id => (byId.get(id).dependencies || []).every(dep => results.has(dep)));
    if (!ready.length) throw new Error('Circular dependency detected');
    const completed = await Promise.all(ready.map(async id => [id, await byId.get(id).action()]));
    for (const [id, result] of completed) { results.set(id, result); pending.delete(id); }
  }
  return results;
}
module.exports = runTaskGraph;
