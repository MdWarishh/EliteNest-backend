// src/controllers/about.controller.js
import AboutContent from "../models/AboutContent.js";
import { deleteFromCloudinary } from "../config/cloudinary.js";

const safeParse = (val, fallback) => {
  if (!val) return fallback;
  if (typeof val === "object" && !Array.isArray(val)) return val;
  try { return JSON.parse(val); } catch { return fallback; }
};

// @GET /api/about — Public
export const getAboutContent = async (req, res, next) => {
  try {
    const about = await AboutContent.getSingleton();
    res.status(200).json({ success: true, data: about });
  } catch (error) { next(error); }
};

// @PUT /api/about — Admin
export const updateAboutContent = async (req, res, next) => {
  try {
    const about = await AboutContent.getSingleton();

    const textFields = safeParse(req.body.textFields, null);

    // ── Hero image ────────────────────────────────────────
    const heroFile = req.files?.heroImage?.[0];
    if (heroFile) {
      if (about.heroImage?.publicId) {
        await deleteFromCloudinary(about.heroImage.publicId).catch(() => {});
      }
      about.heroImage = { url: heroFile.path, publicId: heroFile.filename };
    }

    // ── Story image ───────────────────────────────────────
    const storyFile = req.files?.storyImage?.[0];
    if (storyFile) {
      if (about.storyImage?.publicId) {
        await deleteFromCloudinary(about.storyImage.publicId).catch(() => {});
      }
      about.storyImage = { url: storyFile.path, publicId: storyFile.filename };
    }

    // ── Text fields ───────────────────────────────────────
    if (textFields) {
      const { heroImage: _h, storyImage: _s, ...rest } = textFields;
      Object.assign(about, rest);
    }

    about.markModified("heroImage");
    about.markModified("storyImage");
    await about.save();

    res.status(200).json({ success: true, data: about });
  } catch (error) { next(error); }
};