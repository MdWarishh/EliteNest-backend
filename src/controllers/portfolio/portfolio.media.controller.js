// src/controllers/portfolio/portfolio.media.controller.js
// Image upload, delete aur Before/After management — Admin only

import Portfolio from "../../models/Portfolio.js";
import { deleteFromCloudinary } from "../../config/cloudinary.js";

// @POST /api/portfolio/:id/images — Admin
export const uploadImages = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ success: false, message: "Portfolio not found" });
    }

    if (!req.files?.length) {
      return res.status(400).json({ success: false, message: "No images uploaded" });
    }

    const newImages = req.files.map((file, index) => ({
      url: file.path,
      publicId: file.filename,
      sortOrder: portfolio.images.length + index,
      isFeatured: portfolio.images.length === 0 && index === 0, // pehli image featured
    }));

    portfolio.images.push(...newImages);

    // Thumbnail nahi hai toh pehli image se auto-set karo
    if (!portfolio.thumbnail?.url) {
      portfolio.thumbnail = {
        url: newImages[0].url,
        publicId: newImages[0].publicId,
      };
    }

    await portfolio.save();

    res.status(200).json({
      success: true,
      message: `${newImages.length} image(s) uploaded`,
      data: portfolio,
    });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/portfolio/:id/images/:imageId — Admin
export const deleteImage = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ success: false, message: "Portfolio not found" });
    }

    const image = portfolio.images.id(req.params.imageId);
    if (!image) {
      return res.status(404).json({ success: false, message: "Image not found" });
    }

    await deleteFromCloudinary(image.publicId);
    portfolio.images.pull(req.params.imageId);

    // Agar deleted image thumbnail thi toh update karo
    if (portfolio.thumbnail?.publicId === image.publicId) {
      portfolio.thumbnail = portfolio.images.length > 0
        ? { url: portfolio.images[0].url, publicId: portfolio.images[0].publicId }
        : { url: null, publicId: null };
    }

    await portfolio.save();

    res.status(200).json({ success: true, message: "Image deleted", data: portfolio });
  } catch (error) {
    next(error);
  }
};

// @POST /api/portfolio/:id/before-after — Admin
export const addBeforeAfter = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ success: false, message: "Portfolio not found" });
    }

    const { caption } = req.body;
    const files = req.files;

    if (!files?.beforeImage?.[0] || !files?.afterImage?.[0]) {
      return res.status(400).json({
        success: false,
        message: "Both before and after images are required",
      });
    }

    portfolio.beforeAfterPairs.push({
      beforeImage: {
        url: files.beforeImage[0].path,
        publicId: files.beforeImage[0].filename,
      },
      afterImage: {
        url: files.afterImage[0].path,
        publicId: files.afterImage[0].filename,
      },
      caption: caption || "",
    });

    await portfolio.save();

    res.status(200).json({ success: true, data: portfolio });
  } catch (error) {
    next(error);
  }
};