async function yieldedCPU(iterations) { let sum = 0; const chunk = 1000; for (let i = 0; i < iterations; i++) { sum += i; if (i > 0 && i % chunk === 0) await new Promise(resolve => setTimeout(resolve, 0)); } return sum; }
module.exports = yieldedCPU;
