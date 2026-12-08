function calculateTime(n) {
  if (!Number.isFinite(n) || n < 0) throw new TypeError('n must be a non-negative number');
  const start = performance.now();
  let sum = 0;
  for (let i = 1; i <= Math.floor(n); i++) sum += i;
  return performance.now() - start;
}
module.exports = calculateTime;
