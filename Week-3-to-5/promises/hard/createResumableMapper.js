function createResumableMapper(tasks, limit) {
  const results = new Array(tasks.length); let nextIndex = 0, completed = 0, running = 0, paused = true, completionResolve, completionReject, completionPromise = null;
  const finishIfDone = () => { if (completed === tasks.length && running === 0 && completionResolve) { completionResolve(results); completionResolve = completionReject = null; } };
  const pump = () => { if (paused) { finishIfDone(); return; } while (!paused && running < Math.max(1, limit) && nextIndex < tasks.length) { const index = nextIndex++; running++; Promise.resolve().then(tasks[index]).then(value => { results[index] = value; completed++; }, error => { if (completionReject) completionReject(error); completionResolve = completionReject = null; }).finally(() => { running--; pump(); }); } finishIfDone(); };
  return { start() { if (!completionPromise || (!completionResolve && completed < tasks.length)) completionPromise = new Promise((resolve,reject) => { completionResolve=resolve;completionReject=reject; }); paused=false; pump(); return completionPromise; }, pause() { paused=true; }, getStatus() { return { completed, pending: tasks.length-completed-running, running }; } };
}
module.exports = createResumableMapper;
