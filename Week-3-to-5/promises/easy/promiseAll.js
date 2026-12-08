function promiseAll(promises) {
  return new Promise((resolve, reject) => {
    if (!Array.isArray(promises)) return reject(new TypeError('Input must be an array'));
    if (promises.length === 0) return resolve([]);
    const results = new Array(promises.length); let remaining = promises.length;
    promises.forEach((value, index) => Promise.resolve(value).then(result => { results[index] = result; if (--remaining === 0) resolve(results); }, reject));
  });
}
module.exports = promiseAll;
