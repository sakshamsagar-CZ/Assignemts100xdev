const fs = require('fs');
const path = require('path');
const filePath = process.argv[2] || path.join(__dirname, 'sample.txt');
fs.readFile(filePath, 'utf8', (error, contents) => {
  if (error) return console.error(`Unable to read file: ${error.message}`);
  console.log(contents);
});
