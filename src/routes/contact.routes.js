// src/routes/contact.routes.js

import { Router } from "express";
import {
  submitContact,
  getContacts,
  updateContactStatus,
} from "../controllers/contact.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { contact as contactLimiter } from "../middleware/rateLimiter.middleware.js";

const router = Router();

// ─── Public ───────────────────────────────────────────
router.post("/", contactLimiter, submitContact);

// ─── Admin ────────────────────────────────────────────
router.get("/", protect, getContacts);
router.put("/:id/status", protect, updateContactStatus);

export default router;