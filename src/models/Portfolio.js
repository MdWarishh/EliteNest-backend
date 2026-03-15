import mongoose from "mongoose";
import slugify from "slugify";

// ─── Sub-schemas ──────────────────────────────────────

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, required: true },
  caption: { type: String, default: "" },
  sortOrder: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
});

const beforeAfterSchema = new mongoose.Schema({
  beforeImage: {
    url: { type: String },
    publicId: { type: String },
  },
  afterImage: {
    url: { type: String },
    publicId: { type: String },
  },
  caption: { type: String, default: "" },
});

const videoSchema = new mongoose.Schema({
  url: { type: String },
  publicId: { type: String },
  thumbnail: { type: String, default: null },
  type: {
    type: String,
    enum: ["cloudinary", "youtube", "vimeo"],
    default: "cloudinary",
  },
  youtubeId: { type: String, default: null },
});

// ─── Main Schema ──────────────────────────────────────

const portfolioSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    slug: { type: String, unique: true, lowercase: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    description: { type: String, trim: true, maxlength: 2000 },
    shortDescription: { type: String, trim: true, maxlength: 200 },

    images: [imageSchema],
    videos: [videoSchema],
    beforeAfterPairs: [beforeAfterSchema],

    thumbnail: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },

    projectDetails: {
      location: { type: String, default: "" },
      area: { type: String, default: "" },
      duration: { type: String, default: "" },
      year: { type: Number, default: null },
      client: { type: String, default: "" },
      style: { type: String, default: "" },
      budget: { type: String, default: "" },
    },

    tags: [{ type: String, trim: true, lowercase: true }],
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    viewCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Hooks ────────────────────────────────────────────

// Auto-generate unique slug from title
portfolioSchema.pre("save", async function (next) {
  if (!this.isModified("title")) return next();

  let baseSlug = slugify(this.title, { lower: true, strict: true });
  let slug = baseSlug;
  let count = 1;

  while (await mongoose.model("Portfolio").findOne({ slug, _id: { $ne: this._id } })) {
    slug = `${baseSlug}-${count++}`;
  }

  this.slug = slug;
  next();
});

// Auto-set thumbnail from first image if not set
portfolioSchema.pre("save", function (next) {
  if (!this.thumbnail?.url && this.images?.length > 0) {
    const featured = this.images.find((img) => img.isFeatured) || this.images[0];
    this.thumbnail = { url: featured.url, publicId: featured.publicId };
  }
  next();
});

// ─── Indexes ──────────────────────────────────────────
portfolioSchema.index({ category: 1, isActive: 1 });
portfolioSchema.index({ isFeatured: 1, isActive: 1 });
portfolioSchema.index({ slug: 1 });
portfolioSchema.index({ tags: 1 });

const Portfolio = mongoose.model("Portfolio", portfolioSchema);
export default Portfolio;