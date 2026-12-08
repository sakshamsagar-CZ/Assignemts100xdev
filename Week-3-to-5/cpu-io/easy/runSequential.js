async function runSequential(functions) { const results = []; for (const fn of functions) results.push(await fn()); return results; }
module.exports = runSequential;
