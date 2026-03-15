// src/controllers/ai/designTips.controller.js
import { callGemini, parseJSON } from "../../services/gemini.service.js";

export const getDesignTips = async (req, res, next) => {
  try {
    const { category = "Living Room", style } = req.body;
    const prompt = `Luxury interior design expert. Give 6 specific actionable tips for: ${category}${style ? ` (${style} style)` : ""}.
Respond ONLY with valid JSON, no markdown:
{"tips":["Tip 1 — specific and actionable","Tip 2","Tip 3","Tip 4","Tip 5","Tip 6"]}`;

    const rawText = await callGemini(prompt, { temperature: 0.7, maxOutputTokens: 500 });
    const data = parseJSON(rawText, "object");
    if (!data?.tips?.length) throw new Error("Invalid response");
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("[DesignTips] Error:", err.message);
    next(err);
  }
};