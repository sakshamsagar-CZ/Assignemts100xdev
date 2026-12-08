function findLargestElement(numbers) {
  if (!Array.isArray(numbers) || numbers.length === 0) return undefined;
  return numbers.reduce((largest, value) => value > largest ? value : largest, numbers[0]);
}
module.exports = findLargestElement;
