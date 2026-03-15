// src/middleware/rateLimiter.middleware.js
import rateLimit from "express-rate-limit";

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    message: { success: false, message },
    standardHeaders: true,
    legacyHeaders: false,
  });

// ─── General: 200 req / 15 min ────────────────────────
export const general = createLimiter(
  15 * 60 * 1000,
  200,
  "Too many requests, please try again after 15 minutes."
);

// ─── Auth: 10 attempts / 15 min ───────────────────────
export const auth = createLimiter(
  15 * 60 * 1000,
  10,
  "Too many login attempts. Please try again after 15 minutes."
);

// ─── AI: 30 req / min per IP ──────────────────────────
// Gemini free tier: 15 RPM globally, but per-user we allow more
// Queue system handles actual Gemini throttling
export const ai = createLimiter(
  60 * 1000,
  30,
  "Too many AI requests. Please wait a moment."
);

// ─── Contact: 5 submissions / hour ────────────────────
export const contact = createLimiter(
  60 * 60 * 1000,
  5,
  "Too many messages sent. Please try again after an hour."
);