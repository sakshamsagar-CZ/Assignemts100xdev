function chunkArray(array, size) { if (!Array.isArray(array) || !Number.isInteger(size) || size <= 0) return []; const chunks = []; for (let i = 0; i < array.length; i += size) chunks.push(array.slice(i, i + size)); return chunks; }
module.exports = chunkArray;
