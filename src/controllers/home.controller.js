// src/controllers/home.controller.js
import HomeContent from "../models/HomeContent.js";
import { deleteFromCloudinary } from "../config/cloudinary.js";

const safeParse = (val, fallback) => {
  if (!val) return fallback;
  if (typeof val === "object" && !Array.isArray(val)) return val;
  try { return JSON.parse(val); } catch { return fallback; }
};

// @GET /api/home — Public
export const getHomeContent = async (req, res, next) => {
  try {
    const home = await HomeContent.getSingleton();
    const populated = await home.populate(
      "featuredProjects",
      "title slug thumbnail category shortDescription"
    );
    res.status(200).json({ success: true, data: populated });
  } catch (error) { next(error); }
};

// @PUT /api/home — Admin
export const updateHomeContent = async (req, res, next) => {
  try {
    const home = await HomeContent.getSingleton();

    const hero        = safeParse(req.body.hero,        null);
    const stats       = safeParse(req.body.stats,       null);
    const aboutTeaser = safeParse(req.body.aboutTeaser, null);
    const ctaBanner   = safeParse(req.body.ctaBanner,   null);

    // ── HERO CAROUSEL IMAGES ───────────────────────────────
    //
    // Frontend se 2 cheezein aati hain:
    //   heroExistingUrls  — JSON array of URL strings jo server pe already hain
    //   heroImages        — nai uploaded files (multer array)
    //
    // Logic:
    //   1. heroExistingUrls mein jo URLs hain unhe rakho, baaki Cloudinary se delete karo
    //   2. nai heroImages upload ho ke aa jaati hain (multer already upload kar chuka)
    //   3. dono merge karo → home.hero.mediaUrls

    const heroFiles   = req.files?.heroImages ?? [];      // array of new uploads
    const keepUrls    = safeParse(req.body.heroExistingUrls, []); // existing URLs to keep (strings)

    // Step 1: current mediaUrls mein se jo keepUrls mein nahi hain unhe Cloudinary se delete karo
    const currentEntries = home.hero?.mediaUrls ?? [];

    for (const entry of currentEntries) {
      // BUG FIX: entry.url se compare karo (entry is {url, publicId} object)
      if (entry.url && !keepUrls.includes(entry.url)) {
        if (entry.publicId) {
          await deleteFromCloudinary(entry.publicId).catch(() => {});
        }
      }
    }

    // Step 2: keep karne wali entries filter karo (full objects maintain karo publicId ke sath)
    const keptEntries = currentEntries.filter(
      (e) => e.url && keepUrls.includes(e.url)
    );

    // Step 3: nai uploaded files ko entries mein convert karo
    const newEntries = heroFiles.map((f) => ({
      url      : f.path,       // cloudinary URL (multer-storage-cloudinary sets this)
      publicId : f.filename,   // cloudinary public_id
    }));

    // Step 4: merge
    const mergedUrls = [...keptEntries, ...newEntries];

    // BUG FIX: Direct assignment + markModified('hero.mediaUrls') for nested array
    home.hero.mediaUrls = mergedUrls;

    // Legacy single-image fields sync (pehli image se) for backward compat
    if (mergedUrls.length > 0) {
      home.hero.mediaUrl      = mergedUrls[0].url;
      home.hero.mediaPublicId = mergedUrls[0].publicId;
    } else {
      home.hero.mediaUrl      = null;
      home.hero.mediaPublicId = null;
    }

    // ── ABOUT IMAGE ────────────────────────────────────────
    const aboutFile = req.files?.aboutImage?.[0];
    if (aboutFile) {
      if (home.aboutTeaser?.image?.publicId) {
        await deleteFromCloudinary(home.aboutTeaser.image.publicId).catch(() => {});
      }
      home.aboutTeaser.image = { url: aboutFile.path, publicId: aboutFile.filename };
    }

    // ── TEXT FIELDS ────────────────────────────────────────
    if (hero) {
      // image fields ko overwrite na hone do
      const { mediaUrl: _u, mediaPublicId: _p, mediaUrls: _arr, ...heroText } = hero;
      Object.assign(home.hero, heroText);
    }
    if (stats)       Object.assign(home.stats, stats);
    if (aboutTeaser) {
      const { image: _img, ...rest } = aboutTeaser;
      Object.assign(home.aboutTeaser, rest);
    }
    if (ctaBanner) Object.assign(home.ctaBanner, ctaBanner);

    // BUG FIX: Nested paths properly mark karo taaki Mongoose sab save kare
    home.markModified("hero");
    home.markModified("hero.mediaUrls");   // ✅ nested array explicitly mark karo
    home.markModified("stats");
    home.markModified("aboutTeaser");
    home.markModified("ctaBanner");

    await home.save();

    res.status(200).json({ success: true, data: home });
  } catch (error) { next(error); }
};

// @PUT /api/home/featured-projects — Admin
export const updateFeaturedProjects = async (req, res, next) => {
  try {
    const { projectIds } = req.body;
    if (!Array.isArray(projectIds) || projectIds.length > 6)
      return res.status(400).json({ success: false, message: "Provide up to 6 project IDs" });

    const home = await HomeContent.getSingleton();
    home.featuredProjects = projectIds;
    await home.save();

    res.status(200).json({ success: true, data: home.featuredProjects });
  } catch (error) { next(error); }
};