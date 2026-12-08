const mongoose = require('mongoose');
const itemSchema = new mongoose.Schema({
  householdId: { type: mongoose.Schema.Types.ObjectId, ref: 'Household', required: true, index: true },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  completedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['produce','dairy','meat','pantry','frozen','other'], default: 'other' },
  quantity: { type: Number, min: 1, default: 1 },
  expiryDate: { type: Date, required: true },
  status: { type: String, enum: ['fresh','expiring-soon','expired','used','wasted'], default: 'fresh' }
}, { timestamps: true });
module.exports = mongoose.model('Item', itemSchema);
