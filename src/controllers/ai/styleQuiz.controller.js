// src/controllers/ai/styleQuiz.controller.js
// Feature 3: AI Style Quiz Analyzer (Gemini)

import { callGemini, parseJSON } from "../../services/gemini.service.js";

const buildPrompt = (answersText) => `
Based on these interior design style quiz answers, provide a personalized style recommendation:

${answersText}

Respond ONLY in this exact JSON format:
{
  "primaryStyle": "Style Name",
  "secondaryStyle": "Style Name",
  "characteristics": ["char1", "char2", "char3"],
  "colorPalette": [
    {"name": "Color Name", "hex": "#XXXXXX", "usage": "walls/accent/furniture"},
    {"name": "Color Name", "hex": "#XXXXXX", "usage": "walls/accent/furniture"},
    {"name": "Color Name", "hex": "#XXXXXX", "usage": "walls/accent/furniture"}
  ],
  "keyPieces": ["piece1", "piece2", "piece3"],
  "description": "Inspiring 2-3 sentence description",
  "budgetTier": "Budget-Friendly / Mid-Range / Luxury"
}`;

// @POST /api/ai/analyze-style
export const analyzeStyle = async (req, res, next) => {
  try {
    const { answers } = req.body;

    if (!answers?.length) {
      return res.status(400).json({ success: false, message: "Quiz answers are required" });
    }

    const answersText = answers
      .map((a, i) => `Q${i + 1}: ${a.question}\nAnswer: ${a.answer}`)
      .join("\n\n");

    const rawText = await callGemini(buildPrompt(answersText), {
      temperature: 0.5,
      maxOutputTokens: 800,
    });

    const styleData = parseJSON(rawText, "object");

    if (!styleData) {
      throw new Error("Failed to parse AI style response");
    }

    res.status(200).json({ success: true, data: styleData });
  } catch (error) {
    console.error("Style Quiz Error:", error.message);
    next(error);
  }
};
