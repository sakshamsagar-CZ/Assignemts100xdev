function countVowels(str) { return (String(str).match(/[aeiou]/gi) || []).length; }
module.exports = { countVowels };
