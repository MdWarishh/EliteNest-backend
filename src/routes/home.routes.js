// src/routes/home.routes.js
import { Router } from "express";
import { getHomeContent, updateHomeContent, updateFeaturedProjects } from "../controllers/home.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { uploadBanner } from "../config/cloudinary.js";

const router = Router();

const uploadHomeMedia = uploadBanner.fields([
  { name: "heroImages",  maxCount: 10 }, // ← naya: carousel multiple images
  { name: "heroImage",   maxCount: 1  }, // ← legacy (rakha for backward compat)
  { name: "aboutImage",  maxCount: 1  },
  { name: "bannerMedia", maxCount: 1  }, // ← legacy
]);

router.get("/", getHomeContent);
router.put("/", protect, uploadHomeMedia, updateHomeContent);
router.put("/featured-projects", protect, updateFeaturedProjects);

export default router;