// src/controllers/blog.controller.js
import Blog from "../models/Blog.js";

const safeParse = (val, fallback) => {
  if (val === undefined || val === null) return fallback;
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    // Could be comma-separated like "design, tips" OR JSON array
    const trimmed = val.trim();
    if (trimmed.startsWith("[")) {
      try { return JSON.parse(trimmed); } catch { /* fall through */ }
    }
    // Comma separated
    return trimmed ? trimmed.split(",").map(t => t.trim()).filter(Boolean) : fallback;
  }
  return fallback;
};

const parseBool = (val) => val === "true" || val === true;

// @GET /api/blogs — Public
export const getBlogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 9, category, tag } = req.query;
    const filter = { isPublished: true };
    if (category) filter.category = category;
    if (tag) filter.tags = { $in: [tag] };
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Blog.countDocuments(filter);
    const blogs = await Blog.find(filter).sort("-createdAt").skip(skip).limit(parseInt(limit)).select("-content");
    res.status(200).json({ success: true, total, pages: Math.ceil(total / limit), data: blogs });
  } catch (error) { next(error); }
};

// @GET /api/blogs/admin — Admin all (including unpublished)
export const getAllBlogsAdmin = async (req, res, next) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Blog.countDocuments();
    const blogs = await Blog.find().sort("-createdAt").skip(skip).limit(parseInt(limit)).select("-content");
    res.status(200).json({ success: true, total, data: blogs });
  } catch (error) { next(error); }
};

// @GET /api/blogs/:slug — Public + Admin (by slug or ID)
export const getBlogBySlug = async (req, res, next) => {
  try {
    const param = req.params.slug;
    const isId = /^[0-9a-fA-F]{24}$/.test(param);
    const blog = isId
      ? await Blog.findById(param)
      : await Blog.findOne({ slug: param, isPublished: true });
    if (!blog) return res.status(404).json({ success: false, message: "Blog not found" });
    if (!isId) await Blog.findByIdAndUpdate(blog._id, { $inc: { viewCount: 1 } });
    res.status(200).json({ success: true, data: blog });
  } catch (error) { next(error); }
};

// @POST /api/blogs — Admin
export const createBlog = async (req, res, next) => {
  try {
    if (req.file) {
      req.body.featuredImage = { url: req.file.path, publicId: req.file.filename };
    }
    // tags: handle comma-string, JSON array string, or already array
    req.body.tags = safeParse(req.body.tags, []);
    req.body.isPublished = parseBool(req.body.isPublished);
    req.body.isFeatured  = parseBool(req.body.isFeatured);
    if (req.body.readTime) req.body.readTime = parseInt(req.body.readTime) || 5;

    const blog = await Blog.create(req.body);
    res.status(201).json({ success: true, data: blog });
  } catch (error) { next(error); }
};

// @PUT /api/blogs/:id — Admin
export const updateBlog = async (req, res, next) => {
  try {
    if (req.file) {
      req.body.featuredImage = { url: req.file.path, publicId: req.file.filename };
    }
    req.body.tags = safeParse(req.body.tags, undefined);
    if (req.body.isPublished !== undefined) req.body.isPublished = parseBool(req.body.isPublished);
    if (req.body.isFeatured  !== undefined) req.body.isFeatured  = parseBool(req.body.isFeatured);

    const blog = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!blog) return res.status(404).json({ success: false, message: "Blog not found" });
    res.status(200).json({ success: true, data: blog });
  } catch (error) { next(error); }
};

// @DELETE /api/blogs/:id — Admin
export const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: "Blog not found" });
    res.status(200).json({ success: true, message: "Blog deleted" });
  } catch (error) { next(error); }
};
