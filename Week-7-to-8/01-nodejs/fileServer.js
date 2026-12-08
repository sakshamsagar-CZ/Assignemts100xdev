const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const filesDirectory = path.join(__dirname, 'files');

app.get('/files', (req, res) => {
  fs.readdir(filesDirectory, (error, files) => {
    if (error) return res.status(500).json({ error: 'Failed to retrieve files' });
    res.status(200).json(files);
  });
});

app.get('/file/:filename', (req, res) => {
  const filename = path.basename(req.params.filename);
  fs.readFile(path.join(filesDirectory, filename), 'utf8', (error, content) => {
    if (error) return res.status(404).send('File not found');
    res.status(200).send(content);
  });
});

app.use((req, res) => res.status(404).send('Route not found'));
module.exports = app;
