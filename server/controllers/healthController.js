const { calculateHealthScore } = require('../services/healthScoreService');
const { generateHealthReport } = require('../services/aiHealthService');
const { getWearableData } = require('../services/wearableService');
const Activity = require('../models/Activity');
const Diet = require('../models/Diet');
const Water = require('../models/Water');
const User = require('../models/User');

exports.getDetailedHealthReport = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [activities, meals, water, healthScore] = await Promise.all([
      Activity.find({ userId: req.userId, date: { $gte: today, $lt: tomorrow } }),
      Diet.find({ userId: req.userId, date: { $gte: today, $lt: tomorrow } }),
      Water.findOne({ userId: req.userId, date: { $gte: today, $lt: tomorrow } }),
      calculateHealthScore(req.userId, today)
    ]);

    const report = await generateHealthReport(user, activities, meals, water, healthScore);

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getWearableStats = async (req, res) => {
  try {
    const data = getWearableData();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
