async function runParallel(functions) { return Promise.all(functions.map(fn => fn())); }
module.exports = runParallel;
