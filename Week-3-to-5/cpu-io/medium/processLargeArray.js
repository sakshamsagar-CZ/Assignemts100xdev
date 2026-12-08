async function processLargeArray(items, processFn) { const results = []; const chunkSize = 1000; for (let i = 0; i < items.length; i += chunkSize) { for (let j = i; j < Math.min(i + chunkSize, items.length); j++) results.push(await processFn(items[j], j)); await new Promise(resolve => setImmediate(resolve)); } return results; }
module.exports = processLargeArray;
