function once(fn) {
  let called = false, cachedArgs, waiting = [];
  return (...args) => { const callback = args.pop(); if (called) { if (cachedArgs) callback(...cachedArgs); else waiting.push(callback); return; } called = true; waiting.push(callback); fn(...args, (...result) => { cachedArgs = result; for (const cb of waiting) cb(...result); waiting = []; }); };
}
module.exports = once;
