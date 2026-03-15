// src/controllers/auth.controller.js

import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

// ─── Helpers ──────────────────────────────────────────

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });

const sendTokenResponse = (admin, statusCode, res) => {
  const token = generateToken(admin._id);
  res.status(statusCode).json({
    success: true,
    token,
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      avatar: admin.avatar,
    },
  });
};

// ─── Controllers ──────────────────────────────────────

// @POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // password select:false hai model mein, isliye explicitly select karo
    const admin = await Admin.findOne({ email }).select("+password");

    if (!admin || !(await admin.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    admin.lastLogin = new Date();
    await admin.save({ validateBeforeSave: false });

    sendTokenResponse(admin, 200, res);
  } catch (error) {
    next(error);
  }
};

// @GET /api/auth/me
export const getMe = async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.admin.id);
    res.status(200).json({ success: true, data: admin });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/auth/change-password
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const admin = await Admin.findById(req.admin.id).select("+password");

    if (!(await admin.matchPassword(currentPassword))) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters",
      });
    }

    admin.password = newPassword;
    await admin.save();

    res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/auth/update-profile
export const updateProfile = async (req, res, next) => {
  try {
    const admin = await Admin.findByIdAndUpdate(
      req.admin.id,
      { name: req.body.name },
      { new: true, runValidators: true }
    );
    res.status(200).json({ success: true, data: admin });
  } catch (error) {
    next(error);
  }
};