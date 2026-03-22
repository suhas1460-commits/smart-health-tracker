const Activity = require('../models/Activity');
const Diet = require('../models/Diet');
const { GoogleGenAI } = require('@google/genai');

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

exports.processVoiceLog = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'No text provided' });

    if (!ai) {
      return res.status(503).json({ message: 'AI services are not configured.' });
    }

    const prompt = `
    Analyze the following transcribed text from a health tracker user. 
    Determine if this text is logging an 'Activity' (like running, walking, cycling) or a 'Diet' (like eating, drinking, meals).
    
    Text: "${text}"
    
    If it's an Activity, extract: type (e.g. Running), duration (in minutes, default 30 if not mentioned), calories (estimate roughly based on type and duration).
    If it's a Diet, extract: mealName (e.g. Chicken Salad), calories (estimate roughly), protein (g), carbs (g), fats (g).

    Provide your response in JSON format exactly like this:
    {
      "type": "Activity or Diet",
      "data": {
        // details here depending on type
      }
    }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let textResult = response.text || "{}";
    textResult = textResult.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(textResult);

    if (parsed.type === 'Activity') {
      const activity = new Activity({
        userId: req.userId,
        type: parsed.data.type || 'Workout',
        duration: parsed.data.duration || 30,
        calories: parsed.data.calories || 200,
        date: new Date()
      });
      await activity.save();
      return res.json({ type: 'Activity', log: activity });
    } else if (parsed.type === 'Diet') {
      const diet = new Diet({
        userId: req.userId,
        mealName: parsed.data.mealName || 'Snack',
        calories: parsed.data.calories || 300,
        protein: parsed.data.protein || 10,
        carbs: parsed.data.carbs || 30,
        fats: parsed.data.fats || 10,
        date: new Date()
      });
      await diet.save();
      return res.json({ type: 'Diet', log: diet });
    }

    res.status(400).json({ message: 'Could not classify log.' });
  } catch (error) {
    console.error('Error processing voice log:', error);
    res.status(500).json({ message: error.message });
  }
};
