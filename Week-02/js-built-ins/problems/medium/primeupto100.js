function getPrimesUpTo100() { const primes = []; for (let n = 2; n <= 100; n++) { let prime = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; } if (prime) primes.push(n); } return primes; }
module.exports = { getPrimesUpTo100 };
