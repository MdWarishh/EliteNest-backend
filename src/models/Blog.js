import mongoose from "mongoose";
import slugify from "slugify";

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Blog title is required"],
      trim: true,
      maxlength: 200,
    },
    slug: { type: String, unique: true, lowercase: true },
    content: {
      type: String,
      required: [true, "Blog content is required"],
    },
    excerpt: { type: String, maxlength: 300 },
    featuredImage: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },
    author: { type: String, default: "EliteNest Team" },
    tags: [{ type: String, trim: true, lowercase: true }],
    category: {
      type: String,
      enum: ["Design Tips", "Trends", "Project Stories", "AI & Technology", "Lifestyle"],
      default: "Design Tips",
    },
    isPublished: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    viewCount: { type: Number, default: 0 },
    readTime: { type: Number, default: 5 },
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
  },
  { timestamps: true }
);

// Auto-generate unique slug from title
blogSchema.pre("save", async function (next) {
  if (!this.isModified("title")) return next();

  let baseSlug = slugify(this.title, { lower: true, strict: true });
  let slug = baseSlug;
  let count = 1;

  while (await mongoose.model("Blog").findOne({ slug, _id: { $ne: this._id } })) {
    slug = `${baseSlug}-${count++}`;
  }

  this.slug = slug;
  next();
});

const Blog = mongoose.model("Blog", blogSchema);
export default Blog;