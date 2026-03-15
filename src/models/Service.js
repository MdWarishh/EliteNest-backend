import mongoose from "mongoose";
import slugify from "slugify";

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Service title is required"],
      trim: true,
    },
    slug: { type: String, unique: true, lowercase: true },
    description: { type: String, trim: true },
    shortDescription: { type: String, maxlength: 200 },
    icon: { type: String, default: "" },
    coverImage: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },
    features: [{ type: String }],
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Auto-generate slug from title
serviceSchema.pre("save", function (next) {
  if (this.isModified("title")) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

const Service = mongoose.model("Service", serviceSchema);
export default Service;