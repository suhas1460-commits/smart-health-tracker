const Activity = require('../models/Activity');
const Diet = require('../models/Diet');
const Water = require('../models/Water');
const User = require('../models/User');

exports.calculateHealthScore = async (userId, targetDate = new Date()) => {
  try {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Fetch daily data
    const activities = await Activity.find({
      userId,
      date: { $gte: startOfDay, $lte: endOfDay }
    });
    const meals = await Diet.find({
      userId,
      date: { $gte: startOfDay, $lte: endOfDay }
    });
    const water = await Water.findOne({
      userId,
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    // Sub-scores
    let activityScore = 0; // Max 30
    let nutritionScore = 0; // Max 40
    let hydrationScore = 0; // Max 20
    let consistencyScore = 0; // Max 10

    // 1. Activity (30 pts)
    const activeMinutes = activities.reduce((sum, a) => sum + (a.duration || 0), 0);
    const caloriesBurned = activities.reduce((sum, a) => sum + (a.calories || 0), 0);
    
    // We expect ~30 mins of activity for full points or burning a good chunk of calories
    if (activeMinutes >= 60 || caloriesBurned > 500) {
      activityScore = 30;
    } else if (activeMinutes >= 30 || caloriesBurned > 250) {
      activityScore = 20;
    } else if (activeMinutes > 0) {
      activityScore = 10;
    }

    // 2. Nutrition (40 pts)
    const consumedCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
    const protein = meals.reduce((sum, m) => sum + (m.protein || 0), 0);
    const carbs = meals.reduce((sum, m) => sum + (m.carbs || 0), 0);
    const fats = meals.reduce((sum, m) => sum + (m.fats || 0), 0);
    const totalMacros = protein + carbs + fats || 1; // avoid / 0

    const proteinPct = protein / totalMacros;
    
    if (user.calorieGoal > 0) {
      // Calorie bounded
      const calorieRatio = consumedCalories / user.calorieGoal;
      if (calorieRatio >= 0.8 && calorieRatio <= 1.2) {
        nutritionScore += 20; // Good calorie range
      } else if (calorieRatio > 0.5 && calorieRatio < 1.5) {
        nutritionScore += 10;
      }

      // Macro balance (ideal ~ 30% protein)
      if (proteinPct > 0.25) {
        nutritionScore += 20;
      } else if (proteinPct > 0.15) {
        nutritionScore += 10;
      }
    } else {
        nutritionScore = 20; // default if no goal set
    }

    // 3. Hydration (20 pts)
    const glasses = water ? water.glassesConsumed : 0;
    if (glasses >= 8) {
      hydrationScore = 20;
    } else if (glasses >= 4) {
      hydrationScore = 10;
    } else if (glasses > 0) {
      hydrationScore = 5;
    }

    // 4. Consistency / Streak (10 pts)
    if (user.currentStreak >= 7) {
      consistencyScore = 10;
    } else if (user.currentStreak >= 3) {
      consistencyScore = 5;
    }

    let finalScore = activityScore + nutritionScore + hydrationScore + consistencyScore;
    
    // Cap just in case
    finalScore = Math.min(Math.max(Math.round(finalScore), 0), 100);

    return {
      score: finalScore,
      breakdown: {
        activityScore,
        nutritionScore,
        hydrationScore,
        consistencyScore
      }
    };
  } catch (error) {
    console.error('Error calculating health score:', error);
    return { score: 50, breakdown: null }; // Fallback
  }
};
