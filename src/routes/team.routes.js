// src/routes/team.routes.js

import { Router } from "express";
import {
  getTeam,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} from "../controllers/team.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { uploadAvatar } from "../config/cloudinary.js";

const router = Router();

// ─── Public ───────────────────────────────────────────
router.get("/", getTeam);

// ─── Admin ────────────────────────────────────────────
router.post("/", protect, uploadAvatar.single("avatar"), createTeamMember);
router.put("/:id", protect, uploadAvatar.single("avatar"), updateTeamMember);
router.delete("/:id", protect, deleteTeamMember);

export default router;