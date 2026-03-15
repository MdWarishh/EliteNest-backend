// src/routes/testimonial.routes.js

import { Router } from "express";
import {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from "../controllers/testimonial.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { uploadAvatar } from "../config/cloudinary.js";

const router = Router();

// ─── Public ───────────────────────────────────────────
router.get("/", getTestimonials);

// ─── Admin ────────────────────────────────────────────
router.post("/", protect, uploadAvatar.single("avatar"), createTestimonial);
router.put("/:id", protect, uploadAvatar.single("avatar"), updateTestimonial);
router.delete("/:id", protect, deleteTestimonial);

export default router;