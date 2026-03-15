// src/routes/ai.routes.js

import { Router } from "express";
import {
  chat,
  visualizeRoom,
  analyzeStyle,
  getDesignTips,
  generateColorPalette,
  estimateBudget,
} from "../controllers/ai/index.js";
import { uploadAiImage } from "../config/cloudinary.js";

const router = Router();

// Sabhi AI routes public hain — frontend se directly call hoti hain
router.post("/chat", chat);
router.post("/visualize-room", uploadAiImage.single("roomImage"), visualizeRoom);
router.post("/analyze-style", analyzeStyle);
router.post("/design-tips", getDesignTips);
router.post("/color-palette", generateColorPalette);
router.post("/budget-estimate", estimateBudget);

export default router;