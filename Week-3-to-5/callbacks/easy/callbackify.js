function callbackify(fn) {
  return (...args) => { const callback = args.pop(); if (typeof callback !== 'function') throw new TypeError('Callback is required'); Promise.resolve().then(() => fn(...args)).then(value => callback(null, value), error => callback(error)); };
}
module.exports = callbackify;
