const { GoogleGenAI } = require('@google/genai');
const dotenv = require('dotenv');
dotenv.config();

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

const SYSTEM_PROMPT = `You are HealthBuddy, a friendly and knowledgeable AI health assistant inside a Smart Health Tracker app.

Your responsibilities:
- Answer health, nutrition, fitness, and wellness questions
- Provide personalized tips based on the user's query
- If the user tells you they ate something or did an activity, extract the data so the app can log it

Response rules:
- Keep answers concise (2-4 sentences max unless asked for detail)
- Be encouraging and supportive
- Never give medical diagnoses — recommend seeing a doctor for medical concerns
- Use simple language

IMPORTANT: Always respond in this exact JSON format:
{
  "text": "Your conversational response here",
  "action": null
}

If the user mentions eating food, set action to:
{
  "text": "Your response acknowledging the log",
  "action": {
    "type": "log_diet",
    "data": {
      "mealType": "Breakfast|Lunch|Dinner|Snack",
      "food": "food name",
      "calories": 300,
      "protein": 15,
      "carbs": 30,
      "fats": 10
    }
  }
}

If the user mentions doing an activity, set action to:
{
  "text": "Your response acknowledging the log",
  "action": {
    "type": "log_activity",
    "data": {
      "type": "Running|Cycling|Gym|Walking|Sports",
      "duration": 30,
      "calories": 250
    }
  }
}

Do not include any markdown or text outside the JSON object.`;

exports.chat = async (userMessage, conversationHistory = []) => {
  if (!ai) {
    return {
      text: "AI services are not configured. Please add GEMINI_API_KEY to your .env file to enable the health chatbot.",
      action: null
    };
  }

  const contents = [];

  // Add conversation history
  for (const msg of conversationHistory.slice(-10)) {
    contents.push({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    });
  }

  // Add current message
  contents.push({
    role: 'user',
    parts: [{ text: userMessage }]
  });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      systemInstruction: SYSTEM_PROMPT,
      contents
    });

    let textResult = response.text || '{}';
    textResult = textResult.replace(/```json/g, '').replace(/```/g, '').trim();

    return JSON.parse(textResult);
  } catch (error) {
    console.error('Chatbot error:', error);
    return {
      text: "I'm having trouble thinking right now. Please try again in a moment!",
      action: null
    };
  }
};
