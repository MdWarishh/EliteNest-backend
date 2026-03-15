// src/config/cloudinary.js

import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";

// ─── Cloudinary Init ──────────────────────────────────
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ─── Storage Configs ──────────────────────────────────

const portfolioStorage = new CloudinaryStorage({
  cloudinary,
  params: async () => ({
    folder: "elitenest/portfolio",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 1920, height: 1080, crop: "limit", quality: "auto:good" }],
    public_id: `portfolio_${Date.now()}`,
  }),
});

const videoStorage = new CloudinaryStorage({
  cloudinary,
  params: async () => ({
    folder: "elitenest/videos",
    resource_type: "video",
    allowed_formats: ["mp4", "webm", "mov"],
    public_id: `video_${Date.now()}`,
  }),
});

const blogStorage = new CloudinaryStorage({
  cloudinary,
  params: async () => ({
    folder: "elitenest/blogs",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 1200, quality: "auto:good" }],
    public_id: `blog_${Date.now()}`,
  }),
});

const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: async () => ({
    folder: "elitenest/avatars",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face", quality: "auto" }],
    public_id: `avatar_${Date.now()}`,
  }),
});

const bannerStorage = new CloudinaryStorage({
  cloudinary,
  params: async () => ({
    folder: "elitenest/banners",
    allowed_formats: ["jpg", "jpeg", "png", "webp", "mp4", "webm"],
    resource_type: "auto",
    public_id: `banner_${Date.now()}`,
  }),
});

const aiStorage = new CloudinaryStorage({
  cloudinary,
  params: async () => ({
    folder: "elitenest/ai-uploads",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 1024, height: 1024, crop: "limit" }],
    public_id: `ai_${Date.now()}`,
  }),
});

// ─── File Filters ─────────────────────────────────────

const imageFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  allowed.includes(file.mimetype)
    ? cb(null, true)
    : cb(new Error("Only image files are allowed (jpg, png, webp)"), false);
};

const mediaFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp", "video/mp4", "video/webm", "video/quicktime"];
  allowed.includes(file.mimetype)
    ? cb(null, true)
    : cb(new Error("Only image/video files allowed"), false);
};

// ─── Multer Upload Instances ──────────────────────────

export const uploadPortfolioImages = multer({
  storage: portfolioStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

export const uploadVideo = multer({
  storage: videoStorage,
  fileFilter: mediaFilter,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
});

export const uploadBlogImage = multer({
  storage: blogStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

export const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

export const uploadBanner = multer({
  storage: bannerStorage,
  fileFilter: mediaFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

export const uploadAiImage = multer({
  storage: aiStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// ─── Cloudinary Helpers ───────────────────────────────

export const deleteFromCloudinary = async (publicId, resourceType = "image") => {
  try {
    return await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    throw error;
  }
};

export const extractPublicId = (url) => {
  if (!url) return null;
  const parts = url.split("/");
  const folderPath = parts.slice(parts.indexOf("elitenest")).join("/");
  return folderPath.replace(/\.[^/.]+$/, "");
};

export { cloudinary };