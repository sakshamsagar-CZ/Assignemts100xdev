function sleep(milliseconds) {
  const duration = Math.max(0, Number(milliseconds) || 0);
  const end = Date.now() + duration;
  while (Date.now() < end) { /* intentionally block the event loop */ }
  return Promise.resolve();
}
module.exports = sleep;
