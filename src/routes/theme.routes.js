import express from "express";
import { getTheme, getThemeCSS, updateTheme, resetTheme } from "../controllers/theme.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();
router.get("/",        getTheme);
router.get("/css",     getThemeCSS);
router.put("/",        protect, updateTheme);
router.post("/reset",  protect, resetTheme);
export default router;
