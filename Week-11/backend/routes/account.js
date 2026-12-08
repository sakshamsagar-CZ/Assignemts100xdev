const express = require('express');
const mongoose = require('mongoose');
const { z } = require('zod');
const Account = require('../models/Account');
const auth = require('../middleware');
const router = express.Router();
router.use(auth);

router.get('/balance', async (req, res) => {
  try { const account = await Account.findOne({ userId: req.userId }); if (!account) return res.status(404).json({ message: 'Account not found' }); return res.json({ balance: account.balance }); }
  catch { return res.status(500).json({ message: 'Unable to fetch balance' }); }
});

router.post('/transfer', async (req, res) => {
  const parsed = z.object({ to: z.string().min(1), amount: z.number().positive().finite() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'A valid recipient and positive amount are required' });
  const session = await mongoose.startSession();
  try {
    let response;
    await session.withTransaction(async () => {
      const sender = await Account.findOne({ userId: req.userId }).session(session);
      const receiver = await Account.findOne({ userId: parsed.data.to }).session(session);
      if (!sender || !receiver) throw Object.assign(new Error('Account not found'), { status: 404 });
      if (String(sender._id) === String(receiver._id)) throw Object.assign(new Error('Cannot transfer to your own account'), { status: 400 });
      if (sender.balance < parsed.data.amount) throw Object.assign(new Error('Insufficient balance'), { status: 400 });
      sender.balance -= parsed.data.amount;
      receiver.balance += parsed.data.amount;
      await sender.save({ session });
      await receiver.save({ session });
      response = { message: 'Transfer successful', balance: sender.balance };
    });
    return res.json(response);
  } catch (error) { return res.status(error.status || 500).json({ message: error.status ? error.message : 'Transfer failed' }); }
  finally { await session.endSession(); }
});
module.exports = router;
