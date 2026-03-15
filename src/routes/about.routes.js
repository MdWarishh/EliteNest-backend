// src/routes/about.routes.js
import { Router } from "express";
import { getAboutContent, updateAboutContent } from "../controllers/about.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { uploadBanner } from "../config/cloudinary.js";

const router = Router();

const uploadAboutMedia = uploadBanner.fields([
  { name: "heroImage",  maxCount: 1 },
  { name: "storyImage", maxCount: 1 },
]);

router.get("/",  getAboutContent);
router.put("/", protect, uploadAboutMedia, updateAboutContent);

export default router;