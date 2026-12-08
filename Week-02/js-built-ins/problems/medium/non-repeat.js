function nonrepeat(str) { const counts = new Map(); for (const char of str) counts.set(char, (counts.get(char) || 0) + 1); for (const char of str) if (counts.get(char) === 1) return char; return null; }
module.exports = nonrepeat;
