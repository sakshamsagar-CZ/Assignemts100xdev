async function retryWithBackoff(fn, retries = 3, delay = 100) { let lastError; for (let attempt = 0; attempt <= retries; attempt++) { try { return await fn(); } catch (error) { lastError = error; if (attempt === retries) throw error; await new Promise(resolve => setTimeout(resolve, delay)); } } throw lastError; }
module.exports = retryWithBackoff;
