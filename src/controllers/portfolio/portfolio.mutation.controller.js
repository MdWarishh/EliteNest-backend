// src/controllers/portfolio/portfolio.mutation.controller.js
import Portfolio from "../../models/Portfolio.js";
import { deleteFromCloudinary } from "../../config/cloudinary.js";

// Helper: safely parse string or object
const safeParse = (val, fallback) => {
  if (!val) return fallback;
  if (typeof val === "object" && !Array.isArray(val)) return val;
  if (typeof val === "string") {
    try { return JSON.parse(val); } catch { return fallback; }
  }
  return fallback;
};

// @POST /api/portfolio — Admin (multer already ran, files in req.files)
export const createPortfolio = async (req, res, next) => {
  try {
    const {
      title, category, description, shortDescription,
      projectDetails, tags, isFeatured, isActive,
      sortOrder, metaTitle, metaDescription
    } = req.body;

    // Build thumbnail from uploaded file (Cloudinary URL set by multer-storage-cloudinary)
    let thumbnail = {};
    if (req.files?.thumbnail?.[0]) {
      const t = req.files.thumbnail[0];
      thumbnail = { url: t.path, publicId: t.filename, alt: title };
    }

    // Build images array
    const images = (req.files?.images ?? []).map((f, i) => ({
      url: f.path, publicId: f.filename,
      alt: `${title} - Image ${i + 1}`, isFeatured: i === 0
    }));

    const portfolio = await Portfolio.create({
      title,
      category,
      description,
      shortDescription,
      thumbnail,
      images,
      projectDetails: safeParse(projectDetails, {}),
      tags: safeParse(tags, []),
      isFeatured: isFeatured === "true" || isFeatured === true,
      isActive: isActive !== "false" && isActive !== false,
      sortOrder: Number(sortOrder) || 0,
      metaTitle,
      metaDescription,
    });

    res.status(201).json({ success: true, data: portfolio });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/portfolio/:id — Admin
export const updatePortfolio = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ success: false, message: "Portfolio not found" });
    }

    const updates = { ...req.body };

    updates.projectDetails = safeParse(req.body.projectDetails, portfolio.projectDetails);
    updates.tags           = safeParse(req.body.tags, portfolio.tags);

    if (req.body.isFeatured !== undefined)
      updates.isFeatured = req.body.isFeatured === "true" || req.body.isFeatured === true;
    if (req.body.isActive !== undefined)
      updates.isActive = req.body.isActive !== "false" && req.body.isActive !== false;

    // New thumbnail uploaded
    if (req.files?.thumbnail?.[0]) {
      if (portfolio.thumbnail?.publicId) {
        await deleteFromCloudinary(portfolio.thumbnail.publicId).catch(() => {});
      }
      const t = req.files.thumbnail[0];
      updates.thumbnail = { url: t.path, publicId: t.filename, alt: updates.title || portfolio.title };
    }

    // New gallery images appended
    if (req.files?.images?.length) {
      const newImages = req.files.images.map((f, i) => ({
        url: f.path, publicId: f.filename,
        alt: `${updates.title || portfolio.title} - Image`,
        isFeatured: false
      }));
      updates.images = [...(portfolio.images || []), ...newImages];
    }

    const updated = await Portfolio.findByIdAndUpdate(
      req.params.id, updates, { new: true, runValidators: true }
    ).populate("category", "name slug");

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/portfolio/:id — Admin
export const deletePortfolio = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ success: false, message: "Portfolio not found" });
    }

    const toDelete = [];
    if (portfolio.thumbnail?.publicId) toDelete.push(deleteFromCloudinary(portfolio.thumbnail.publicId));
    portfolio.images.forEach(img => img.publicId && toDelete.push(deleteFromCloudinary(img.publicId)));
    portfolio.videos.filter(v => v.publicId).forEach(v => toDelete.push(deleteFromCloudinary(v.publicId, "video")));

    await Promise.allSettled(toDelete);
    await Portfolio.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: "Portfolio project deleted" });
  } catch (error) {
    next(error);
  }
};

// @PATCH /api/portfolio/:id/toggle-featured — Admin
export const toggleFeatured = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ success: false, message: "Portfolio not found" });
    }
    portfolio.isFeatured = !portfolio.isFeatured;
    await portfolio.save();
    res.status(200).json({ success: true, data: { isFeatured: portfolio.isFeatured } });
  } catch (error) {
    next(error);
  }
};
