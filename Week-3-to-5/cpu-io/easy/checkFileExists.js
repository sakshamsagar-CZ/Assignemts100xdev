const fs = require('fs').promises;
async function checkFileExists(filePath) { if (typeof filePath !== 'string' || !filePath) return false; try { await fs.access(filePath); return true; } catch { return false; } }
module.exports = checkFileExists;
