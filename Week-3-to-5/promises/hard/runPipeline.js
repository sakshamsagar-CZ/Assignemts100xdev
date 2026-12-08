async function runPipeline(fns, signal) {
  const abortError = () => Object.assign(new Error('Abort: pipeline cancelled'), { name: 'AbortError' });
  if (signal?.aborted) throw abortError();
  let value;
  for (const fn of fns) {
    if (signal?.aborted) throw abortError();
    let onAbort;
    const aborted = signal ? new Promise((_, reject) => { onAbort = () => reject(abortError()); signal.addEventListener('abort', onAbort, { once: true }); }) : new Promise(() => {});
    try { value = await Promise.race([Promise.resolve().then(() => fn(value, signal)), aborted]); }
    finally { if (onAbort) signal.removeEventListener('abort', onAbort); }
  }
  if (signal?.aborted) throw abortError();
  return value;
}
module.exports = runPipeline;
