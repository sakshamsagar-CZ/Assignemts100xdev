function createWindowAggregator(windowSize, onWindowReady) { const values = []; return value => { values.push(value); if (values.length > windowSize) values.shift(); onWindowReady(values.reduce((sum, item) => sum + item, 0) / values.length); }; }
module.exports = createWindowAggregator;
