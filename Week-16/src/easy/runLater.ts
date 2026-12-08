// Schedule a callback to run after the requested delay.
export function runLater(callback: () => void, delay: number): void {
  setTimeout(callback, Math.max(0, delay));
}
