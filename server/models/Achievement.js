const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['HydrationMaster', 'ActiveWeek', 'HealthyEating', 'StreakMaster', 'CalorieMaster'] },
  title: String,
  description: String,
  icon: String,
  unlockedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Achievement', achievementSchema);
