const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Google Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);

// Chat session storage (in production, use Redis)
const chatSessions = new Map();
const liveChatQueue = new Map();

// Get or create Gemini chat session
async function getGeminiChat(sessionId) {
  if (!chatSessions.has(sessionId)) {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const chat = model.startChat({
      history: [],
      generationConfig: { maxOutputTokens: 500, temperature: 0.7 },
    });
    chatSessions.set(sessionId, { chat, history: [] });
  }
  return chatSessions.get(sessionId);
}

module.exports = {
  getGeminiChat,
  chatSessions,
  liveChatQueue
};
