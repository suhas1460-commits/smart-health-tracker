const mongoose = require('mongoose');

const waterSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  glassesConsumed: { type: Number, default: 0, min: 0, max: 12 },
  date: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Water', waterSchema);
