const { GoogleGenAI } = require('@google/genai');
const dotenv = require('dotenv');
dotenv.config();

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

exports.analyzeFood = async (imageBuffer, mimeType) => {
  if (!ai) {
    return {
      detected: true,
      food: 'Unknown Food',
      mealType: 'Snack',
      calories: 250,
      protein: 10,
      carbs: 30,
      fats: 8,
      confidence: 0,
      message: 'AI services not configured. Showing default estimates. Add GEMINI_API_KEY to .env.'
    };
  }

  const base64Image = imageBuffer.toString('base64');

  const prompt = `
  Analyze this food image and provide nutritional estimates.
  
  Identify the food item(s) in the image and estimate the nutritional content per serving.
  
  Provide your response in JSON format exactly like this:
  {
    "food": "Name of the food (e.g., Grilled Chicken Salad)",
    "mealType": "Breakfast | Lunch | Dinner | Snack (choose the most likely one)",
    "calories": 350,
    "protein": 25,
    "carbs": 15,
    "fats": 12,
    "confidence": 85
  }
  
  - calories, protein (g), carbs (g), fats (g) should be realistic estimates
  - confidence is 0-100 indicating how confident you are in the identification
  Do not include any other markdown or text outside the JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mimeType || 'image/jpeg',
                data: base64Image
              }
            }
          ]
        }
      ]
    });

    let textResult = response.text || '{}';
    textResult = textResult.replace(/```json/g, '').replace(/```/g, '').trim();

    const parsed = JSON.parse(textResult);
    return {
      detected: true,
      food: parsed.food || 'Detected Food',
      mealType: parsed.mealType || 'Snack',
      calories: parsed.calories || 200,
      protein: parsed.protein || 10,
      carbs: parsed.carbs || 25,
      fats: parsed.fats || 8,
      confidence: parsed.confidence || 50
    };
  } catch (error) {
    console.error('Error analyzing food image:', error);
    return {
      detected: false,
      food: 'Unknown',
      mealType: 'Snack',
      calories: 200,
      protein: 10,
      carbs: 25,
      fats: 8,
      confidence: 0,
      message: 'Could not analyze the image. Please try again.'
    };
  }
};
