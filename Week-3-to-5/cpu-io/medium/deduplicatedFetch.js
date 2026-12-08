const pendingRequests = new Map();
function deduplicatedFetch(id, apiCall) { if (pendingRequests.has(id)) return pendingRequests.get(id); const request = Promise.resolve().then(() => apiCall(id)).finally(() => pendingRequests.delete(id)); pendingRequests.set(id, request); return request; }
module.exports = deduplicatedFetch;
