function fetchWithTimeout(url, ms, callback) {
  let settled = false;
  const timer = setTimeout(() => { if (!settled) { settled = true; callback(new Error('Request Timed Out')); } }, ms);
  try { global.fetch(url, (error, data) => { if (settled) return; settled = true; clearTimeout(timer); callback(error || null, error ? undefined : data); }); }
  catch (error) { if (!settled) { settled = true; clearTimeout(timer); callback(error); } }
}
module.exports = fetchWithTimeout;
