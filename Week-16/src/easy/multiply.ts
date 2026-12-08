// Multiply the results returned by two zero-argument numeric functions.
export function multiplyResults(f1: () => number, f2: () => number): number {
  return f1() * f2();
}
