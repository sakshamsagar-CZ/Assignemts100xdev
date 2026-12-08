function heavyCPU(iterations) { let sum = 0; for (let i = 0; i < iterations; i++) sum += i; return sum; }
module.exports = heavyCPU;
