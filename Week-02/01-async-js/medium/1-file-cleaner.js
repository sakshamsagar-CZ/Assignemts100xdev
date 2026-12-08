const fs = require('fs');
const path = require('path');
const filePath = process.argv[2] || path.join(__dirname, 'input.txt');
fs.readFile(filePath, 'utf8', (readError, contents) => {
  if (readError) return console.error(`Unable to read file: ${readError.message}`);
  const cleaned = contents.replace(/\s+/g, ' ').trim();
  fs.writeFile(filePath, cleaned, 'utf8', writeError => {
    if (writeError) return console.error(`Unable to write file: ${writeError.message}`);
    console.log('File cleaned successfully.');
  });
});
