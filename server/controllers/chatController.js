const Activity = require('../models/Activity');
const Diet = require('../models/Diet');
const { chat } = require('../services/chatbotService');

exports.handleChat = async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) return res.status(400).json({ message: 'No message provided' });

    const result = await chat(message, history || []);

    // If the AI suggests an action, execute it
    if (result.action) {
      if (result.action.type === 'log_diet' && result.action.data) {
        const d = result.action.data;
        const meal = new Diet({
          userId: req.userId,
          mealType: d.mealType || 'Snack',
          food: d.food || 'Snack',
          calories: d.calories || 200,
          protein: d.protein || 10,
          carbs: d.carbs || 25,
          fats: d.fats || 8,
          date: new Date()
        });
        await meal.save();
        result.action.saved = true;
      } else if (result.action.type === 'log_activity' && result.action.data) {
        const a = result.action.data;
        const activity = new Activity({
          userId: req.userId,
          type: a.type || 'Walking',
          duration: a.duration || 30,
          calories: a.calories || 200,
          date: new Date()
        });
        await activity.save();
        result.action.saved = true;
      }
    }

    res.json(result);
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ message: error.message });
  }
};
