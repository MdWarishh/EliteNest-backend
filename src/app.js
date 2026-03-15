// src/app.js
// Express app setup — middleware, routes, error handling

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

import { notFound, errorHandler } from "./middleware/error.middleware.js";
import { general, auth, ai } from "./middleware/rateLimiter.middleware.js";
import registerRoutes from "./routes/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();

// ─── Security ─────────────────────────────────────────
app.use(helmet());

// ─── CORS ─────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:4200",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ─── Body Parsers ─────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ─── Logger (dev only) ────────────────────────────────
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// ─── Rate Limiters ────────────────────────────────────
app.use("/api/", general);
app.use("/api/auth/", auth);
app.use("/api/ai/", ai);

// ─── Static Files ─────────────────────────────────────
app.use("/uploads", express.static(join(__dirname, "../uploads")));

// ─── Health Check ─────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EliteNest API is running",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ───────────────────────────────────────
registerRoutes(app);

// ─── Error Handlers (always last) ────────────────────
app.use(notFound);
app.use(errorHandler);

export default app;