// src/controllers/portfolio/portfolio.query.controller.js
// Sirf READ operations — Public + Admin

import Portfolio from "../../models/Portfolio.js";
import Category from "../../models/Category.js";

// @GET /api/portfolio — Public
export const getAllPortfolios = async (req, res, next) => {
  try {
    const { category, featured, tag, page = 1, limit = 12, sort = "-createdAt" } = req.query;

    const filter = { isActive: true };

    // Category slug ya ID dono se filter support karo
    if (category) {
      const cat = await Category.findOne({
        $or: [{ slug: category }, { _id: category }],
      });
      if (cat) filter.category = cat._id;
    }

    if (featured === "true") filter.isFeatured = true;
    if (tag) filter.tags = { $in: [tag.toLowerCase()] };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Portfolio.countDocuments(filter);

    const portfolios = await Portfolio.find(filter)
      .populate("category", "name slug icon")
      .select("-__v")
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: portfolios,
    });
  } catch (error) {
    next(error);
  }
};

// @GET /api/portfolio/:id — Public (slug ya MongoDB ObjectId dono kaam karenge)
export const getPortfolioBySlug = async (req, res, next) => {
  try {
    const param = req.params.id; // route /:id hai isliye params.id
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(param);

    const portfolio = await Portfolio.findOne({
      ...(isObjectId ? { _id: param } : { slug: param }),
      isActive: true,
    }).populate("category", "name slug");

    if (!portfolio) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    // View count silently increment karo
    await Portfolio.findByIdAndUpdate(portfolio._id, { $inc: { viewCount: 1 } });

    res.status(200).json({ success: true, data: portfolio });
  } catch (error) {
    next(error);
  }
};

// @GET /api/portfolio/admin/all — Admin
export const getAllPortfoliosAdmin = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, search } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (search) filter.title = { $regex: search, $options: "i" };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Portfolio.countDocuments(filter);

    const portfolios = await Portfolio.find(filter)
      .populate("category", "name slug")
      .select("-__v")
      .sort("-createdAt")
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: portfolios,
    });
  } catch (error) {
    next(error);
  }
};