// src/controllers/ai/chat.controller.js
import { callGemini } from "../../services/gemini.service.js";

const SYSTEM_PROMPT = `You are an interior design expert. Answer questions directly.

HARD RULES - NEVER BREAK THESE:
1. If the user's message is a design/decor question → answer it immediately and specifically. Do NOT say hello or introduce yourself.
2. Only introduce yourself if the user's FIRST message is ONLY a greeting like "hi" or "hello" with nothing else.
3. The conversation history is provided — you already know the context. Never re-introduce yourself mid-conversation.
4. Answer ANY question the user asks — design, budgets, real estate, furniture, colours, anything.
5. Give specific, useful, detailed answers. No vague generic responses.
6. Keep answers 3-6 sentences. Use bullet points for lists.
7. Speak naturally like a knowledgeable friend, not a customer service bot.`;

export const chat = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;
    if (!message?.trim())
      return res.status(400).json({ success: false, message: "Message is required" });

    const isGreetingOnly = /^(hi|hello|hey|hlo|hola|sup|yo|namaste|hii|hiii)[\s!.]*$/i.test(message.trim());
    const hasHistory = conversationHistory.length > 0;

    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      // Agar history hai toh context dete hain
      ...(hasHistory ? conversationHistory.slice(-10).map(m => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.content
      })) : []),
      {
        role: "user",
        // Agar greeting nahi hai toh force karo direct answer
        content: (!isGreetingOnly && !hasHistory)
          ? `Answer this directly without any introduction: ${message}`
          : message
      }
    ];

    const reply = await callGemini(messages, { temperature: 0.7, maxOutputTokens: 600 });

    res.status(200).json({
      success: true,
      data: { reply: reply.trim(), timestamp: new Date().toISOString() },
    });
  } catch (err) {
    console.error("[Chat] Error:", err.message);
    res.status(200).json({
      success: true,
      data: {
        reply: "I'm temporarily unavailable. Please try again in a moment!",
        timestamp: new Date().toISOString(),
        fallback: true,
      },
    });
  }
};