const Activity = require('../models/Activity');
const Diet = require('../models/Diet');
const Water = require('../models/Water');
const Achievement = require('../models/Achievement');
const User = require('../models/User');

exports.getWeeklySummary = async (req, res) => {
  try {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const activities = await Activity.find({
      userId: req.userId,
      date: { $gte: oneWeekAgo }
    });

    const meals = await Diet.find({
      userId: req.userId,
      date: { $gte: oneWeekAgo }
    });

    const waters = await Water.find({
      userId: req.userId,
      date: { $gte: oneWeekAgo }
    });

    res.json({
      totalCalories: activities.reduce((sum, a) => sum + a.calories, 0),
      activeMinutes: activities.reduce((sum, a) => sum + a.duration, 0),
      activitiesCount: activities.length,
      mealsCount: meals.length,
      totalWater: waters.reduce((sum, w) => sum + w.glassesConsumed, 0)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const { calculateHealthScore } = require('../services/healthScoreService');

exports.getHealthScore = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const today = new Date();
    
    // Use the comprehensive health score logic
    const { score, breakdown } = await calculateHealthScore(req.userId, today);

    // Save history / trends in user model if required later (Optional)

    res.json({
      score: score || 0,
      breakdown,
      streak: user.currentStreak || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAchievements = async (req, res) => {
  try {
    const achievements = await Achievement.find({ userId: req.userId }).sort({ unlockedAt: -1 });
    res.json(achievements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.checkAndAwardAchievements = async (userId) => {
  try {
    const user = await User.findById(userId);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const waters = await Water.find({
      userId: userId,
      date: { $gte: sevenDaysAgo }
    }).sort({ date: -1 });

    const activities = await Activity.find({
      userId: userId,
      date: { $gte: sevenDaysAgo }
    }).sort({ date: -1 });

    const meals = await Diet.find({
      userId: userId,
      date: { $gte: sevenDaysAgo }
    }).sort({ date: -1 });

    const achievements = [];

    // Hydration Master - 7+ days with 8+ glasses
    const hydrationDays = new Set();
    waters.forEach(w => {
      if (w.glassesConsumed >= 8) {
        const dateStr = new Date(w.date).toDateString();
        hydrationDays.add(dateStr);
      }
    });
    
    if (hydrationDays.size >= 7) {
      const existing = await Achievement.findOne({ userId: userId, type: 'HydrationMaster' });
      if (!existing) {
        const achievement = new Achievement({
          userId: userId,
          type: 'HydrationMaster',
          title: 'Hydration Master',
          description: 'Drank 8+ glasses daily for 7 days',
          icon: '💧'
        });
        await achievement.save();
        achievements.push(achievement);
      }
    }

    // Active Week - 5+ days of exercise
    const activeDays = new Set();
    activities.forEach(a => {
      const dateStr = new Date(a.date).toDateString();
      activeDays.add(dateStr);
    });
    
    if (activeDays.size >= 5) {
      const existing = await Achievement.findOne({ userId: userId, type: 'ActiveWeek' });
      if (!existing) {
        const achievement = new Achievement({
          userId: userId,
          type: 'ActiveWeek',
          title: 'Active Week',
          description: 'Exercised 5+ days in a week',
          icon: '🔥'
        });
        await achievement.save();
        achievements.push(achievement);
      }
    }

    // Healthy Eating - 5+ days within calorie goal
    const mealDays = {};
    meals.forEach(m => {
      const dateStr = new Date(m.date).toDateString();
      mealDays[dateStr] = (mealDays[dateStr] || 0) + m.calories;
    });
    
    let healthyDays = 0;
    Object.values(mealDays).forEach(dailyCalories => {
      if (dailyCalories >= user.calorieGoal * 0.8 && dailyCalories <= user.calorieGoal * 1.2) {
        healthyDays++;
      }
    });
    
    if (healthyDays >= 5) {
      const existing = await Achievement.findOne({ userId: userId, type: 'HealthyEating' });
      if (!existing) {
        const achievement = new Achievement({
          userId: userId,
          type: 'HealthyEating',
          title: 'Healthy Eating',
          description: 'Stayed within calorie goal 5+ days',
          icon: '🍎'
        });
        await achievement.save();
        achievements.push(achievement);
      }
    }

    // Streak Master - 10+ day streak
    if (user.currentStreak >= 10) {
      const existing = await Achievement.findOne({ userId: userId, type: 'StreakMaster' });
      if (!existing) {
        const achievement = new Achievement({
          userId: userId,
          type: 'StreakMaster',
          title: 'Streak Master',
          description: '10+ day activity streak',
          icon: '⚡'
        });
        await achievement.save();
        achievements.push(achievement);
      }
    }

    return achievements;
  } catch (error) {
    console.error('Error checking achievements:', error);
    return [];
  }
};
