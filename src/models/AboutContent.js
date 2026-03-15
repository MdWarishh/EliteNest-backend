// src/models/AboutContent.js
import mongoose from "mongoose";

const aboutContentSchema = new mongoose.Schema(
  {
    // ── Hero section ──────────────────────────────────────
    heroImage: {
      url:      { type: String, default: null },
      publicId: { type: String, default: null },
    },
    heroSubtitle: {
      type: String,
      default: "Passionate designers crafting extraordinary living spaces",
    },

    // ── Story / Who We Are section ────────────────────────
    storyImage: {
      url:      { type: String, default: null },
      publicId: { type: String, default: null },
    },
    storyHeading:   { type: String, default: "Transforming Spaces," },
    storyHeadingEm: { type: String, default: "Elevating Lives" },
    storyPara1: {
      type: String,
      default: "Founded over a decade ago, EliteNest has grown from a small design studio to one of the most sought-after interior design firms in the country. We believe that beautiful spaces don't just look good — they make life better.",
    },
    storyPara2: {
      type: String,
      default: "Our approach combines deep listening, creative vision, and meticulous execution. Every project is a collaboration between our designers and our clients, resulting in spaces that feel both personal and extraordinary.",
    },
  },
  { timestamps: true }
);

// Singleton — always one document
aboutContentSchema.statics.getSingleton = async function () {
  let doc = await this.findOne();
  if (!doc) doc = await this.create({});
  return doc;
};

const AboutContent = mongoose.model("AboutContent", aboutContentSchema);
export default AboutContent;