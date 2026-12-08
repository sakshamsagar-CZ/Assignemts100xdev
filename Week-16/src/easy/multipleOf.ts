// Return true when num is divisible by a non-zero divisor.
export function isMultipleOf(num: number, divisor: number): boolean {
  return divisor !== 0 && num % divisor === 0;
}
