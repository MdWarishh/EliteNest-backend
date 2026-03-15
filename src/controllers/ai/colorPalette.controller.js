// src/controllers/ai/colorPalette.controller.js
import { callGemini, parseJSON } from "../../services/gemini.service.js";

export const generateColorPalette = async (req, res, next) => {
  try {
    const { description, mood, roomType, style } = req.body;
    const desc = description || `${mood || "calm"} ${roomType || "living room"} in ${style || "modern"} style`;

    const prompt = `Interior design color consultant. Generate luxury palette for: "${desc}"
Respond ONLY with valid JSON, no markdown:
{"paletteName":"Name","palette":[{"name":"Color Name","hex":"#XXXXXX","use":"Where to use"}],"tip":"Expert tip"}
Exactly 5 colors.`;

    const rawText = await callGemini(prompt, { temperature: 0.7, maxOutputTokens: 500 });
    const data = parseJSON(rawText, "object");
    if (!data?.palette) throw new Error("Invalid response");
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("[ColorPalette] Error:", err.message);
    next(err);
  }
};