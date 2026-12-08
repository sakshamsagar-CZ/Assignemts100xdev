function timeLimit(fn, t) { return (...args) => { let timer; return Promise.race([Promise.resolve().then(() => fn(...args)), new Promise((_, reject) => { timer = setTimeout(() => reject('Time Limit Exceeded'), t); })]).finally(() => clearTimeout(timer)); }; }
module.exports = timeLimit;
