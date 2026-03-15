// src/middleware/auth.middleware.js

import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

// ─── Protect (Admin login required) ──────────────────
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. No token provided.",
    });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.admin = await Admin.findById(decoded.id).select("-password");

    if (!req.admin) {
      return res.status(401).json({ success: false, message: "Admin not found. Token invalid." });
    }

    if (!req.admin.isActive) {
      return res.status(403).json({ success: false, message: "Account is deactivated. Contact support." });
    }

    next();
  } catch (error) {
    next(error);
  }
};

// ─── Optional Auth (Token hai toh attach karo, nahi hai toh continue) ──
export const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader?.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.admin = await Admin.findById(decoded.id).select("-password");
    } catch {
      req.admin = null; // Invalid token — silently ignore
    }
  }

  next();
};