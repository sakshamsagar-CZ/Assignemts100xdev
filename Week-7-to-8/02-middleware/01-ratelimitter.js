const express = require('express');
const app = express();
const requestsByUser = new Map();

app.use((req, res, next) => {
  const userId = req.get('user-id');
  if (!userId) return res.status(400).json({ error: 'user-id is required' });
  const now = Date.now();
  const entry = requestsByUser.get(userId);
  const recent = entry && now - entry.windowStart < 1000 ? entry : { windowStart: now, count: 0 };
  recent.count += 1;
  requestsByUser.set(userId, recent);
  if (recent.count > 5) return res.sendStatus(404);
  next();
});
app.get('/user', (req, res) => res.status(200).json({ name: 'john' }));
app.post('/user', (req, res) => res.status(200).json({ msg: 'created dummy user' }));
module.exports = app;
