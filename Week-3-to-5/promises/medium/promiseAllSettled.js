function promiseAllSettled(promises) { return Promise.all(Array.from(promises, value => Promise.resolve(value).then(result => ({ status: 'fulfilled', value: result }), reason => ({ status: 'rejected', reason })))); }
module.exports = promiseAllSettled;
