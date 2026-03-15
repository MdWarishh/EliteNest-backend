// src/controllers/team.controller.js

import Team from "../models/Team.js";

// @GET /api/team — Public
export const getTeam = async (req, res, next) => {
  try {
    const team = await Team.find({ isActive: true }).sort("sortOrder");
    res.status(200).json({ success: true, data: team });
  } catch (error) {
    next(error);
  }
};

// @POST /api/team — Admin
export const createTeamMember = async (req, res, next) => {
  try {
    if (req.file) req.body.avatar = { url: req.file.path, publicId: req.file.filename };

    const member = await Team.create(req.body);
    res.status(201).json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/team/:id — Admin
export const updateTeamMember = async (req, res, next) => {
  try {
    if (req.file) req.body.avatar = { url: req.file.path, publicId: req.file.filename };

    const member = await Team.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!member) {
      return res.status(404).json({ success: false, message: "Member not found" });
    }

    res.status(200).json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/team/:id — Admin
export const deleteTeamMember = async (req, res, next) => {
  try {
    await Team.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Team member deleted" });
  } catch (error) {
    next(error);
  }
};