const express = require('express');
const crypto = require('crypto');
const app = express();
app.use(express.json());

const users = [];

app.post('/signup', (req, res) => {
  const { email, password, firstName, lastName } = req.body || {};
  if (![email, password, firstName, lastName].every(value => typeof value === 'string' && value.trim())) {
    return res.status(400).send('Invalid signup details');
  }
  if (users.some(user => user.email === email)) return res.status(409).send('User already exists');
  users.push({ email, password, firstName, lastName });
  return res.status(201).send('Signup successful');
});

app.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = users.find(item => item.email === email && item.password === password);
  if (!user) return res.status(401).send('Unauthorized');
  return res.status(200).json({
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    authToken: crypto.randomBytes(24).toString('hex')
  });
});

app.get('/data', (req, res) => {
  const { email, password } = req.headers;
  const authenticated = users.some(user => user.email === email && user.password === password);
  if (!authenticated) return res.status(401).send('Unauthorized');
  return res.status(200).json({
    users: users.map(({ email, firstName, lastName }) => ({ email, firstName, lastName }))
  });
});

app.use((_req, res) => res.status(404).send('Route not found'));
module.exports = app;
