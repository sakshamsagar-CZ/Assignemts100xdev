const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const User = require('../models/User');
const Account = require('../models/Account');
const auth = require('../middleware');
const router = express.Router();

const signupSchema = z.object({ username: z.string().email(), password: z.string().min(6), firstName: z.string().min(1), lastName: z.string().min(1) });
const signinSchema = z.object({ username: z.string().email(), password: z.string().min(1) });
const tokenFor = userId => jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/signup', async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid input', errors: parsed.error.flatten() });
  try {
    const { username, password, firstName, lastName } = parsed.data;
    if (await User.exists({ username })) return res.status(409).json({ message: 'User already exists' });
    const user = await User.create({ username, password: await bcrypt.hash(password, 12), firstName, lastName });
    await Account.create({ userId: user._id, balance: Math.floor(Math.random() * 10000) + 1000 });
    return res.status(201).json({ token: tokenFor(user._id), user: { id: user._id, username, firstName, lastName } });
  } catch { return res.status(500).json({ message: 'Unable to create user' }); }
});

router.post('/signin', async (req, res) => {
  const parsed = signinSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid input' });
  try {
    const user = await User.findOne({ username: parsed.data.username });
    if (!user || !(await bcrypt.compare(parsed.data.password, user.password))) return res.status(401).json({ message: 'Invalid credentials' });
    return res.json({ token: tokenFor(user._id), user: { id: user._id, username: user.username, firstName: user.firstName, lastName: user.lastName } });
  } catch { return res.status(500).json({ message: 'Unable to sign in' }); }
});

router.put('/', auth, async (req, res) => {
  const schema = z.object({ firstName: z.string().min(1).optional(), lastName: z.string().min(1).optional(), password: z.string().min(6).optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid input' });
  const update = { ...parsed.data };
  if (update.password) update.password = await bcrypt.hash(update.password, 12);
  try { const user = await User.findByIdAndUpdate(req.userId, update, { new: true }).select('-password'); return user ? res.json({ user }) : res.status(404).json({ message: 'User not found' }); }
  catch { return res.status(500).json({ message: 'Unable to update user' }); }
});

router.get('/bulk', auth, async (req, res) => {
  const filter = String(req.query.filter || '').trim();
  if (!filter) return res.json({ users: [] });
  try { const users = await User.find({ $or: [{ firstName: { $regex: filter, $options: 'i' } }, { lastName: { $regex: filter, $options: 'i' } }, { username: { $regex: filter, $options: 'i' } }], _id: { $ne: req.userId } }).select('username firstName lastName').limit(20); return res.json({ users }); }
  catch { return res.status(500).json({ message: 'Unable to search users' }); }
});
module.exports = router;
