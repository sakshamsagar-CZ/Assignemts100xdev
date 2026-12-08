require('dotenv').config();
const express = require('express');
const cors = require('cors');
const submitRouter = require('./routes/submit');
const progressRouter = require('./routes/progress');

const app = express();
app.use(cors());
app.use(express.json());
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/submit', submitRouter);
app.use('/progress', progressRouter);
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`Learning Platform API listening on ${port}`));
}
module.exports = app;
