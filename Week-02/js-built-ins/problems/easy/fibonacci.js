function fibonacci(n) {
  if (!Number.isInteger(n) || n < 0) throw new RangeError('n must be a non-negative integer');
  const result = []; let a = 0, b = 1;
  for (let i = 0; i < n; i++) { result.push(a); [a, b] = [b, a + b]; }
  return result;
}
function fibonacciRecursive(n) {
  if (!Number.isInteger(n) || n < 0) throw new RangeError('n must be a non-negative integer');
  const memo = [0, 1];
  const fib = k => memo[k] ?? (memo[k] = fib(k - 1) + fib(k - 2));
  return fib(n);
}
module.exports = { fibonacci, fibonacciRecursive };
