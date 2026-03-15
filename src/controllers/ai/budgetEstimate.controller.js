// src/controllers/ai/budgetEstimate.controller.js
import { callGemini, parseJSON } from "../../services/gemini.service.js";

export const estimateBudget = async (req, res, next) => {
  try {
    const { roomType = "Living Room", area = "500", style = "Modern", quality = "Premium" } = req.body;

    const prompt = `Interior design budget consultant for India. Estimate cost:
Room: ${roomType}, Area: ${area} sq ft, Style: ${style}, Quality: ${quality}
Respond ONLY with valid JSON, no markdown:
{"totalRange":"₹X–Y Lakhs","perSqFt":"₹X–Y/sqft","breakdown":[{"category":"Furniture","range":"₹X–Y","percentage":35}],"timeline":"X weeks","notes":"tip"}
Include 6-7 breakdown categories.`;

    const rawText = await callGemini(prompt, { temperature: 0.4, maxOutputTokens: 600 });
    const data = parseJSON(rawText, "object");
    if (!data?.totalRange) throw new Error("Invalid response");
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("[BudgetEstimate] Error:", err.message);
    next(err);
  }
};