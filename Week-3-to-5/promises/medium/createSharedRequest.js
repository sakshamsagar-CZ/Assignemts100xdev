function createSharedRequest(apiCallFn) { let inFlight = null; return (...args) => { if (inFlight) return inFlight; const request = Promise.resolve().then(() => apiCallFn(...args)); inFlight = request; const clear = () => { if (inFlight === request) inFlight = null; }; request.then(clear, clear); return request; }; }
module.exports = createSharedRequest;
