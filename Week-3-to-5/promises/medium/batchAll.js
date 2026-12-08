async function batchAll(tasks, batchSize) { const results = []; const size = Math.max(1, batchSize); for (let i = 0; i < tasks.length; i += size) results.push(...await Promise.all(tasks.slice(i, i + size).map(task => task()))); return results; }
module.exports = batchAll;
