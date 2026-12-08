const mongoose = require('mongoose');
const householdSchema = new mongoose.Schema({
  name: { type: String, required: true, minlength: 3, maxlength: 30, trim: true },
  inviteCode: { type: String, required: true, unique: true, uppercase: true, minlength: 6, maxlength: 6 },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  wasteScore: { type: Number, default: 0, min: 0, max: 100 }
}, { timestamps: true });
module.exports = mongoose.model('Household', householdSchema);
