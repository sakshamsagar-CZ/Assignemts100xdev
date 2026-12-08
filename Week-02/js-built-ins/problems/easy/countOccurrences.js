function countOccurrences(arr) { return (arr || []).reduce((counts, value) => { const key = String(value); counts[key] = (counts[key] || 0) + 1; return counts; }, {}); }
module.exports = countOccurrences;
