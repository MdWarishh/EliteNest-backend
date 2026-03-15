// src/controllers/testimonial.controller.js

import Testimonial from "../models/Testimonial.js";

// @GET /api/testimonials — Public
export const getTestimonials = async (req, res, next) => {
  try {
    const testimonials = await Testimonial.find({ isActive: true }).sort("sortOrder -createdAt");
    res.status(200).json({ success: true, data: testimonials });
  } catch (error) {
    next(error);
  }
};

// @POST /api/testimonials — Admin
export const createTestimonial = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.file) data.avatar = { url: req.file.path, publicId: req.file.filename };

    const testimonial = await Testimonial.create(data);
    res.status(201).json({ success: true, data: testimonial });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/testimonials/:id — Admin
export const updateTestimonial = async (req, res, next) => {
  try {
    if (req.file) req.body.avatar = { url: req.file.path, publicId: req.file.filename };

    const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!testimonial) {
      return res.status(404).json({ success: false, message: "Testimonial not found" });
    }

    res.status(200).json({ success: true, data: testimonial });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/testimonials/:id — Admin
export const deleteTestimonial = async (req, res, next) => {
  try {
    await Testimonial.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Testimonial deleted" });
  } catch (error) {
    next(error);
  }
};