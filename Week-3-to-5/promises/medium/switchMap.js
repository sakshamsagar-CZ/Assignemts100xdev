function switchMap(apiCall) { let latest = 0; return (...args) => { const requestId = ++latest; return Promise.resolve().then(() => apiCall(...args)).then(value => requestId === latest ? value : undefined); }; }
module.exports = switchMap;
