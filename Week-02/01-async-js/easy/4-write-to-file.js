const fs = require('fs');
const path = require('path');
const filePath = process.argv[2] || path.join(__dirname, 'output.txt');
const contents = process.argv[3] || 'This file was written asynchronously.';
fs.writeFile(filePath, contents, 'utf8', error => {
  if (error) return console.error(`Unable to write file: ${error.message}`);
  console.log(`Successfully wrote ${filePath}`);
});
