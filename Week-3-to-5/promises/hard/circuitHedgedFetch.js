function createCircuitHedgedFetch() {
  let state = 'CLOSED';
  let failures = 0;
  let lastGood = null;

  return async function circuitHedgedFetch(url, options = {}) {
    if (state === 'OPEN') return lastGood;

    const primaryController = new AbortController();
    let backupController;
    let timer;
    const fetchJson = async signal => {
      const response = await fetch(url, { ...options, signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    };

    const primary = fetchJson(primaryController.signal);
    const backup = new Promise((resolve, reject) => {
      timer = setTimeout(() => {
        backupController = new AbortController();
        fetchJson(backupController.signal).then(resolve, reject);
      }, 200);
    });

    try {
      const result = await Promise.race([primary, backup]);
      clearTimeout(timer);
      primaryController.abort();
      backupController?.abort();
      lastGood = result;
      failures = 0;
      state = 'CLOSED';
      return result;
    } catch (error) {
      clearTimeout(timer);
      primaryController.abort();
      backupController?.abort();
      failures += 1;
      if (failures >= 3) state = 'OPEN';
      throw error;
    }
  };
}

const circuitHedgedFetch = createCircuitHedgedFetch();
module.exports = circuitHedgedFetch;
