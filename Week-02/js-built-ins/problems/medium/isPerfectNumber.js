function isPerfectNumber(num) {
  if (!Number.isInteger(num) || num <= 1) return false;
  let sum = 1;
  for (let divisor = 2; divisor * divisor <= num; divisor++) {
    if (num % divisor === 0) { sum += divisor; if (divisor !== num / divisor) sum += num / divisor; }
  }
  return sum === num;
}
module.exports = { isPerfectNumber };
