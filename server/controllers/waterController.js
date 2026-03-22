const Water = require('../models/Water');
const { checkAndAwardAchievements } = require('./analyticsController');

exports.getWaterToday = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let water = await Water.findOne({
      userId: req.userId,
      date: { $gte: today, $lt: tomorrow }
    });

    if (!water) {
      water = new Water({ userId: req.userId, glassesConsumed: 0, date: new Date() });
      await water.save();
    }

    res.json(water);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateWater = async (req, res) => {
  try {
    const { glassesConsumed } = req.body;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let water = await Water.findOne({
      userId: req.userId,
      date: { $gte: today, $lt: tomorrow }
    });

    if (!water) {
      water = new Water({ userId: req.userId, glassesConsumed: glassesConsumed || 0, date: new Date() });
    } else {
      water.glassesConsumed = Math.min(Math.max(glassesConsumed || 0, 0), 12);
    }

    await water.save();

    await checkAndAwardAchievements(req.userId);

    res.json(water);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
