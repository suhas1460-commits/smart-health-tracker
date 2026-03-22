const { GoogleGenAI } = require('@google/genai');
const dotenv = require('dotenv');
dotenv.config();

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

exports.generateHealthReport = async (userData, activities, meals, water, healthScoreData) => {
  if (!ai) {
    return {
      summary: "AI services are not configured. Please add GEMINI_API_KEY to your .env file.",
      recommendations: ["Stay hydrated", "Keep moving", "Eat balanced meals"],
      trendPrediction: "Neutral"
    };
  }

  const prompt = `
  Analyze the following daily health data for a user and provide a short, actionable health report. 
  
  User Goal: ${userData.calorieGoal || 2000} daily calories.
  Health Score: ${healthScoreData.score}/100 
  
  Today's Activity: ${activities.length} activities logged. Burned ${activities.reduce((s, a) => s + (a.calories||0), 0)} calories over ${activities.reduce((s, a) => s + (a.duration||0), 0)} minutes.
  Today's Diet: ${meals.length} meals logged. Consumed ${meals.reduce((s, m) => s + (m.calories||0), 0)} calories. 
  Macros: ${meals.reduce((s, m) => s + (m.protein||0), 0)}g Protein, ${meals.reduce((s, m) => s + (m.carbs||0), 0)}g Carbs, ${meals.reduce((s, m) => s + (m.fats||0), 0)}g Fats.
  Hydration: ${water ? water.glassesConsumed : 0}/8 glasses of water.
  
  Provide your response in JSON format exactly like this:
  {
    "summary": "A 2-3 sentence encouraging and analytical summary of their day.",
    "recommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3"],
    "trendPrediction": "Positive | Neutral | Negative (choose one based on the data)"
  }
  Do not include any other markdown or text outside the JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    let textResult = response.text || "{}";
    
    // Clean up potential markdown blocks if the model ignores the instruction
    textResult = textResult.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(textResult);
  } catch (error) {
    console.error('Error generating AI report:', error);
    return {
      summary: "Unable to generate AI insights at this time.",
      recommendations: ["Check your API quota or connection."],
      trendPrediction: "Neutral"
    };
  }
};
