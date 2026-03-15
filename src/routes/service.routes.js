// src/routes/service.routes.js

import { Router } from "express";
import {
  getServices,
  createService,
  updateService,
  deleteService,
} from "../controllers/service.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { uploadPortfolioImages } from "../config/cloudinary.js";

const router = Router();

// ─── Public ───────────────────────────────────────────
router.get("/", getServices);

// ─── Admin ────────────────────────────────────────────
router.post("/", protect, uploadPortfolioImages.single("coverImage"), createService);
router.put("/:id", protect, uploadPortfolioImages.single("coverImage"), updateService);
router.delete("/:id", protect, deleteService);

export default router;