async function sumPromises(p1, p2) { const [a, b] = await Promise.all([p1, p2]); return a + b; }
module.exports = sumPromises;
