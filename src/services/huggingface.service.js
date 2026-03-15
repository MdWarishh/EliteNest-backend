// src/services/huggingface.service.js
// Room Visualizer using Unsplash API (free, unlimited, HD real photos)

import axios from "axios";

export const buildRoomPrompt = (roomType, style) =>
  `${style} ${roomType} interior design`;

// Room + Style → best Unsplash search query
const buildSearchQuery = (roomType, styleName) => {
  const roomMap = {
    "Living Room":   "living room interior",
    "Bedroom":       "bedroom interior design",
    "Kitchen":       "kitchen interior design",
    "Dining Room":   "dining room interior",
    "Home Office":   "home office interior",
    "Bathroom":      "bathroom interior design",
    "Entryway":      "entryway foyer interior",
  };

  const styleMap = {
    "Modern Luxury":            "modern luxury",
    "Contemporary Minimalist":  "contemporary minimalist",
    "Classic Traditional":      "classic traditional",
    "Bohemian Eclectic":        "bohemian eclectic",
    "Scandinavian Clean":       "scandinavian",
    "Industrial Chic":          "industrial",
    "Japandi Zen":              "japandi zen",
    "Art Deco Glamour":         "art deco",
    "Coastal Relaxed":          "coastal",
    "Mid-Century Modern":       "mid century modern",
  };

  const room       = roomMap[roomType]   || `${roomType} interior`;
  const styleQuery = styleMap[styleName] || styleName;
  return `${styleQuery} ${room}`;
};

export const generateRoomImage = async (prompt, roomType = "", style = "") => {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  if (!accessKey) throw new Error("UNSPLASH_ACCESS_KEY not set in .env");

  const query = buildSearchQuery(roomType, style) || prompt;
  console.log(`[Unsplash] Searching: "${query}"`);

  try {
    // Random page (1-3) for variety
    const page = Math.floor(Math.random() * 3) + 1;

    const response = await axios.get("https://api.unsplash.com/search/photos", {
      params: {
        query,
        per_page: 10,
        page,
        orientation: "landscape",
        content_filter: "high",
      },
      headers: {
        Authorization: `Client-ID ${accessKey}`,
      },
      timeout: 10000,
    });

    const results = response.data?.results;
    if (!results?.length) throw new Error("No images found");

    // Random pick from results for variety
    const pick = results[Math.floor(Math.random() * results.length)];

    // Return full HD URL (1080p)
    const imageUrl = pick.urls?.full || pick.urls?.regular;
    const thumbUrl = pick.urls?.regular; // for preview

    console.log(`[Unsplash] ✓ Found: ${pick.description || query}`);

    return {
      imageUrl,
      thumbUrl,
      photographer: pick.user?.name,
      photographerUrl: pick.user?.links?.html,
      unsplashUrl: pick.links?.html,
      altDescription: pick.alt_description || query,
    };
  } catch (err) {
    console.log("[Unsplash] Error:", err.message);
    throw err;
  }
};