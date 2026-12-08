function reverseInteger(num) { if (!Number.isFinite(num) || !Number.isInteger(num)) throw new TypeError('Input must be an integer'); const sign = Math.sign(num); return sign * Number(String(Math.abs(num)).split('').reverse().join('')); }
module.exports = reverseInteger;
