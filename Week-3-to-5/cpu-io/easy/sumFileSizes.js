const fs = require('fs').promises;
async function sumFileSizes(filePaths) { const stats = await Promise.all(filePaths.map(filePath => fs.stat(filePath))); return stats.reduce((sum, stat) => sum + stat.size, 0); }
module.exports = sumFileSizes;
