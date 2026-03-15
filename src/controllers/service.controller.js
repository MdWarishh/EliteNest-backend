// src/controllers/service.controller.js

import Service from "../models/Service.js";

// @GET /api/services — Public
export const getServices = async (req, res, next) => {
  try {
    const services = await Service.find({ isActive: true }).sort("sortOrder");
    res.status(200).json({ success: true, data: services });
  } catch (error) {
    next(error);
  }
};

// @POST /api/services — Admin
export const createService = async (req, res, next) => {
  try {
    if (req.file) req.body.coverImage = { url: req.file.path, publicId: req.file.filename };
    if (req.body.features && typeof req.body.features === "string") {
      req.body.features = JSON.parse(req.body.features);
    }

    const service = await Service.create(req.body);
    res.status(201).json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/services/:id — Admin
export const updateService = async (req, res, next) => {
  try {
    if (req.file) req.body.coverImage = { url: req.file.path, publicId: req.file.filename };

    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!service) {
      return res.status(404).json({ success: false, message: "Service not found" });
    }

    res.status(200).json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/services/:id — Admin
export const deleteService = async (req, res, next) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Service deleted" });
  } catch (error) {
    next(error);
  }
};