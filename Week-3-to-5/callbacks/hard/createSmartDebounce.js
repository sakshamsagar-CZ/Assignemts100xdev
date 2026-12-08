function createSmartDebounce(worker, waitMs) {
  let timer = null, version = 0;
  return (input, callback) => { const current = ++version; clearTimeout(timer); timer = setTimeout(() => { try { worker(input, (error, result) => { if (current === version) callback(error || null, result); }); } catch (error) { if (current === version) callback(error); } }, waitMs); };
}
module.exports = createSmartDebounce;
