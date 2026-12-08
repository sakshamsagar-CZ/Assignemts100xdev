async function everyAsync(array, predicate) { for (let index = 0; index < array.length; index++) if (!(await predicate(array[index], index, array))) return false; return true; }
module.exports = everyAsync;
