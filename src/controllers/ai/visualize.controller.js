// src/controllers/ai/visualize.controller.js
import { generateRoomImage, buildRoomPrompt } from "../../services/huggingface.service.js";

export const visualizeRoom = async (req, res) => {
  try {
    const { style = "Modern Luxury", roomType = "Living Room" } = req.body;
    console.log(`[Visualizer] Searching: ${style} ${roomType}`);

    const prompt = buildRoomPrompt(roomType, style);
    const result = await generateRoomImage(prompt, roomType, style);

    res.status(200).json({
      success: true,
      data: {
        // Frontend mein vizResult() ko imageUrl se update karna hoga
        imageUrl:        result.imageUrl,
        thumbUrl:        result.thumbUrl,
        style,
        roomType,
        // Credit info (Unsplash require karta hai attribution)
        credit: {
          photographer:    result.photographer,
          photographerUrl: result.photographerUrl,
          unsplashUrl:     result.unsplashUrl,
        },
      },
    });
  } catch (err) {
    console.error("[Visualizer] Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Could not find room images. Please try again.",
    });
  }
};