function compressWords(arr) { if (!Array.isArray(arr) || arr.length === 0) return []; const result = []; for (let i = 0; i < arr.length;) { let j = i + 1; while (j < arr.length && arr[j] === arr[i]) j++; result.push(`${arr[i]}${j - i > 1 ? j - i : ''}`); i = j; } return result; }
module.exports = compressWords;
