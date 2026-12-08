function promiseRace(promises) { return new Promise((resolve, reject) => { for (const value of promises) Promise.resolve(value).then(resolve, reject); }); }
module.exports = promiseRace;
