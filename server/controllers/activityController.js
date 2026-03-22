const Activity = require('../models/Activity');
const User = require('../models/User');
const { checkAndAwardAchievements } = require('./analyticsController');

exports.addActivity = async (req, res) => {
  try {
    const { type, duration, calories } = req.body;
    if (!type || !duration || !calories) return res.status(400).json({ message: 'All fields required' });

    const activity = new Activity({
      userId: req.userId,
      type,
      duration: parseInt(duration),
      calories: parseInt(calories),
      date: new Date()
    });

    await activity.save();

    const user = await User.findById(req.userId);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    
    const lastActivity = await Activity.findOne({
      userId: req.userId,
      date: { $gte: yesterday }
    }).sort({ date: -1 });

    if (lastActivity) {
      user.currentStreak = (user.currentStreak || 0) + 1;
    } else {
      user.currentStreak = 1;
    }
    user.lastActivityDate = new Date();
    await user.save();

    await checkAndAwardAchievements(req.userId);

    res.status(201).json(activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getActivities = async (req, res) => {
  try {
    const activities = await Activity.find({ userId: req.userId }).sort({ date: -1 });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getWeeklyActivities = async (req, res) => {
  try {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const activities = await Activity.find({
      userId: req.userId,
      date: { $gte: oneWeekAgo }
    }).sort({ date: 1 });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteActivity = async (req, res) => {
  try {
    await Activity.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
