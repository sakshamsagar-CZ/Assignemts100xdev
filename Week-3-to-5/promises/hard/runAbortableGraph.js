async function runAbortableGraph(tasks, signal) {
  const results={};const pending=new Set(Object.keys(tasks));const running=new Set();let aborted=false;
  const abortError=()=>Object.assign(new Error('AbortError'),{name:'AbortError'});
  if(signal?.aborted)throw abortError();
  let rejectAbort;const abortPromise=new Promise((_,reject)=>{rejectAbort=reject;});
  const onAbort=()=>{aborted=true;rejectAbort(abortError());};signal?.addEventListener('abort',onAbort,{once:true});
  const execute=async()=>{try{while(pending.size||running.size){if(aborted)throw abortError();let started=false;for(const id of [...pending]){const task=tasks[id];if((task.deps||[]).every(dep=>Object.prototype.hasOwnProperty.call(results,dep))&&running.size<Number.MAX_SAFE_INTEGER){pending.delete(id);started=true;const promise=Promise.resolve().then(()=>task.fn(signal)).then(value=>{results[id]=value;}).finally(()=>running.delete(promise));running.add(promise);}}if(!started){if(running.size===0&&pending.size)throw new Error('Circular dependency detected');if(running.size)await Promise.race(running);}}return results;}finally{signal?.removeEventListener('abort',onAbort);}};
  return Promise.race([execute(),abortPromise]);
}
module.exports = runAbortableGraph;
