function promiseAny(promises) {
  return new Promise((resolve, reject) => { const list = Array.from(promises || []); if (!list.length) return reject(new Error('Empty iterable')); const errors = new Array(list.length); let rejected = 0; list.forEach((p, i) => Promise.resolve(p).then(resolve, error => { errors[i] = error; if (++rejected === list.length) reject(new AggregateError(errors, 'All promises were rejected')); })); });
}
module.exports = promiseAny;
