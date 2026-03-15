// src/routes/portfolio.routes.js
import { Router } from "express";
import {
  getAllPortfolios,
  getPortfolioBySlug,
  getAllPortfoliosAdmin,
  createPortfolio,
  updatePortfolio,
  deletePortfolio,
  toggleFeatured,
  uploadImages,
  deleteImage,
  addBeforeAfter,
} from "../controllers/portfolio/index.js";
import { protect } from "../middleware/auth.middleware.js";
import { uploadPortfolioImages } from "../config/cloudinary.js";

const router = Router();

// multer: thumbnail(1) + images(20)
const uploadPortfolioForm = uploadPortfolioImages.fields([
  { name: "thumbnail", maxCount: 1 },
  { name: "images",    maxCount: 20 },
]);

// ─── Public ───────────────────────────────────────────
router.get("/",           getAllPortfolios);
router.get("/admin/all",  protect, getAllPortfoliosAdmin);  // ← before /:slug
router.get("/:id",        getPortfolioBySlug);              // works for slug OR id

// ─── Admin: CRUD ──────────────────────────────────────
router.post("/",      protect, uploadPortfolioForm, createPortfolio);
router.put("/:id",    protect, uploadPortfolioForm, updatePortfolio);
router.delete("/:id", protect, deletePortfolio);
router.patch("/:id/toggle-featured", protect, toggleFeatured);

// ─── Admin: Extra Media ───────────────────────────────
router.post("/:id/images",      protect, uploadPortfolioImages.array("images", 20), uploadImages);
router.delete("/:id/images/:imageId", protect, deleteImage);
router.post(
  "/:id/before-after",
  protect,
  uploadPortfolioImages.fields([
    { name: "beforeImage", maxCount: 1 },
    { name: "afterImage",  maxCount: 1 },
  ]),
  addBeforeAfter
);

export default router;
