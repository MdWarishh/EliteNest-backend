import mongoose from "mongoose";

const homeContentSchema = new mongoose.Schema(
  {
    hero: {
      type: { type: String, enum: ["image", "video"], default: "image" },

      // ── NEW: multiple carousel images ──────────────────
      mediaUrls: [
        {
          url:      { type: String },
          publicId: { type: String },
        },
      ],

      // ── LEGACY: single image (kept for backward compat) ─
      mediaUrl:      { type: String, default: null },
      mediaPublicId: { type: String, default: null },

      headline:    { type: String, default: "Crafting Spaces That Inspire",              maxlength: 100 },
      subHeadline: { type: String, default: "Premium Interior Design for Discerning Tastes", maxlength: 200 },
      ctaText:     { type: String, default: "Explore Our Work" },
      ctaLink:     { type: String, default: "/portfolio" },
    },

    // Admin picks up to 6 portfolio IDs to show on home
    featuredProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Portfolio" }],

    stats: {
      projectsCompleted: { type: Number, default: 150 },
      happyClients:      { type: Number, default: 120 },
      yearsExperience:   { type: Number, default: 10  },
      citiesCovered:     { type: Number, default: 5   },
    },

    aboutTeaser: {
      heading: {
        type: String,
        default: "We Design Dreams Into Reality",
      },
      description: {
        type: String,
        default: "EliteNest is a premium interior design studio dedicated to creating spaces that reflect your personality and elevate your lifestyle.",
      },
      image: {
        url:      { type: String, default: null },
        publicId: { type: String, default: null },
      },
      videoUrl: { type: String, default: null },
    },

    whyChooseUs: [
      {
        icon:        { type: String, default: "✨" },
        title:       { type: String, default: "Premium Quality" },
        description: { type: String, default: "We use only the finest materials." },
        sortOrder:   { type: Number, default: 0 },
      },
    ],

    ctaBanner: {
      heading:    { type: String, default: "Ready to Transform Your Space?" },
      subHeading: { type: String, default: "Book a free consultation today." },
      buttonText: { type: String, default: "Get Free Consultation" },
      backgroundImage: {
        url:      { type: String, default: null },
        publicId: { type: String, default: null },
      },
    },

    seo: {
      metaTitle: {
        type: String,
        default: "EliteNest | Premium Interior Design",
      },
      metaDescription: {
        type: String,
        default: "EliteNest - Luxury interior design for residential and commercial spaces.",
      },
      keywords: [{ type: String }],
    },
  },
  { timestamps: true }
);

// Singleton pattern — only ONE document ever exists
homeContentSchema.statics.getSingleton = async function () {
  let doc = await this.findOne();
  if (!doc) doc = await this.create({});
  return doc;
};

const HomeContent = mongoose.model("HomeContent", homeContentSchema);
export default HomeContent;