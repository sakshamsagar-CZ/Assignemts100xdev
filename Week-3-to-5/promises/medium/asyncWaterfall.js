function asyncWaterfall(tasks, initialValue) { return tasks.reduce((chain, task) => chain.then(value => task(value)), Promise.resolve(initialValue)); }
module.exports = asyncWaterfall;
