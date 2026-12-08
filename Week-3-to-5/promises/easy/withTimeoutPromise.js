function withTimeoutPromise(promise, ms) { let timer; return Promise.race([Promise.resolve(promise), new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Request Timed Out')), ms); })]).finally(() => clearTimeout(timer)); }
module.exports = withTimeoutPromise;
