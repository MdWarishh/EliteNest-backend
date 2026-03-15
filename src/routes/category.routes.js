// src/routes/category.routes.js

import { Router } from "express";
import {
  getAllCategories,
  getAllCategoriesAdmin,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { uploadPortfolioImages } from "../config/cloudinary.js";

const router = Router();

// ─── Public ───────────────────────────────────────────
router.get("/", getAllCategories);

// ─── Admin ────────────────────────────────────────────
router.get("/admin/all", protect, getAllCategoriesAdmin);
router.post("/", protect, uploadPortfolioImages.single("coverImage"), createCategory);
router.put("/:id", protect, uploadPortfolioImages.single("coverImage"), updateCategory);
router.delete("/:id", protect, deleteCategory);

export default router;