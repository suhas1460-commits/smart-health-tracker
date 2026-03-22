const Diet = require('../models/Diet');
const { checkAndAwardAchievements } = require('./analyticsController');
const { analyzeFood } = require('../services/foodRecognitionService');

exports.addMeal = async (req, res) => {
  try {
    const { mealType, food, calories, protein, carbs, fats } = req.body;
    if (!mealType || !food || !calories) return res.status(400).json({ message: 'Required fields missing' });

    const meal = new Diet({
      userId: req.userId,
      mealType,
      food,
      calories: parseInt(calories),
      protein: protein ? parseInt(protein) : 0,
      carbs: carbs ? parseInt(carbs) : 0,
      fats: fats ? parseInt(fats) : 0,
      date: new Date()
    });

    await meal.save();

    await checkAndAwardAchievements(req.userId);

    res.status(201).json(meal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTodayMeals = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const meals = await Diet.find({
      userId: req.userId,
      date: { $gte: today, $lt: tomorrow }
    }).sort({ date: -1 });
    
    const totals = {
      calories: meals.reduce((sum, m) => sum + m.calories, 0),
      protein: meals.reduce((sum, m) => sum + m.protein, 0),
      carbs: meals.reduce((sum, m) => sum + m.carbs, 0),
      fats: meals.reduce((sum, m) => sum + m.fats, 0)
    };

    res.json({ meals, totals });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteMeal = async (req, res) => {
  try {
    await Diet.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.photoDetect = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image provided' });
    }

    const result = await analyzeFood(req.file.buffer, req.file.mimetype);
    res.json(result);
  } catch (error) {
    console.error('Photo detect error:', error);
    res.status(500).json({ message: error.message });
  }
};
