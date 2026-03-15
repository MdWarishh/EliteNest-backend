// src/controllers/category.controller.js

import Category from "../models/Category.js";
import { deleteFromCloudinary } from "../config/cloudinary.js";

// @GET /api/categories — Public
export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort("sortOrder")
      .select("-__v");
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

// @GET /api/categories/admin/all — Admin
export const getAllCategoriesAdmin = async (req, res, next) => {
  try {
    const categories = await Category.find().sort("sortOrder").select("-__v");
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

// @POST /api/categories — Admin
export const createCategory = async (req, res, next) => {
  try {
    const { name, description, icon, sortOrder } = req.body;

    const coverImage = req.file
      ? { url: req.file.path, publicId: req.file.filename }
      : { url: null, publicId: null };

    const category = await Category.create({ name, description, icon, sortOrder, coverImage });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/categories/:id — Admin
export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    // Purani image delete karo agar nayi upload hui hai
    if (req.file) {
      if (category.coverImage?.publicId) {
        await deleteFromCloudinary(category.coverImage.publicId);
      }
      req.body.coverImage = { url: req.file.path, publicId: req.file.filename };
    }

    const updated = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/categories/:id — Admin
export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    if (category.coverImage?.publicId) {
      await deleteFromCloudinary(category.coverImage.publicId);
    }

    await Category.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Category deleted" });
  } catch (error) {
    next(error);
  }
};