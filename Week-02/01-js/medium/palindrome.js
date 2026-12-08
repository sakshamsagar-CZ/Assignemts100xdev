function isPalindrome(str) {
  const normalized = String(str).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  return normalized === [...normalized].reverse().join('');
}
module.exports = isPalindrome;
