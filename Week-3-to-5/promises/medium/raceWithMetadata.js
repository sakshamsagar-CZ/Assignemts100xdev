async function raceWithMetadata(promiseMap) { const entries = Object.entries(promiseMap || {}); return Promise.race(entries.map(([winner, promise]) => Promise.resolve(promise).then(value => ({ winner, value })))); }
module.exports = raceWithMetadata;
