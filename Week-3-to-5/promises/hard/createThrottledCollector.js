function createThrottledCollector(batchFn, batchSize, msLimit) {
  let batch = [];
  let timer = null;
  let nextAllowedAt = 0;

  const flush = () => {
    if (!batch.length) return;
    const current = batch;
    batch = [];
    clearTimeout(timer);
    timer = null;
    const wait = Math.max(0, nextAllowedAt - Date.now());
    nextAllowedAt = Math.max(Date.now(), nextAllowedAt) + msLimit;
    setTimeout(async () => {
      try {
        const result = await batchFn(current.map(item => item.value));
        current.forEach(item => item.resolve(result));
      } catch (error) {
        current.forEach(item => item.reject(error));
      }
    }, wait);
  };

  return {
    add(value) {
      return new Promise((resolve, reject) => {
        batch.push({ value, resolve, reject });
        if (batch.length >= batchSize) flush();
        else if (!timer) timer = setTimeout(flush, msLimit);
      });
    }
  };
}
module.exports = createThrottledCollector;
