// src/routes/blog.routes.js
import { Router } from "express";
import { getBlogs, getBlogBySlug, getAllBlogsAdmin, createBlog, updateBlog, deleteBlog } from "../controllers/blog.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { uploadBlogImage } from "../config/cloudinary.js";

const router = Router();

router.get("/",           getBlogs);
router.get("/admin/all",  protect, getAllBlogsAdmin);  // must be before /:slug
router.get("/:slug",      getBlogBySlug);

router.post("/",   protect, uploadBlogImage.single("featuredImage"), createBlog);
router.put("/:id", protect, uploadBlogImage.single("featuredImage"), updateBlog);
router.delete("/:id", protect, deleteBlog);

export default router;
