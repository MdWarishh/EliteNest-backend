// src/routes/upload.routes.js
// Generic single image upload — admin use ke liye

import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import { uploadPortfolioImages } from "../config/cloudinary.js";

const router = Router();

router.post("/image", protect, uploadPortfolioImages.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }

  res.status(200).json({
    success: true,
    data: {
      url: req.file.path,
      publicId: req.file.filename,
    },
  });
});

export default router;