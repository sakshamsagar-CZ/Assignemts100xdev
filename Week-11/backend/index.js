require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const api = require('./routes');
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json());
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/v1', api);
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));
if (require.main === module) {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) throw new Error('MONGODB_URI and JWT_SECRET must be configured');
  mongoose.connect(process.env.MONGODB_URI).then(() => app.listen(Number(process.env.PORT) || 3000, () => console.log('Payments API is running'))).catch(error => { console.error('MongoDB connection failed:', error.message); process.exit(1); });
}
module.exports = app;
