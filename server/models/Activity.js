const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['Running', 'Cycling', 'Gym', 'Walking', 'Sports'], required: true },
  duration: { type: Number, required: true },
  calories: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('Activity', activitySchema);
