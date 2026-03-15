import mongoose from "mongoose";

const testimonialSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: [true, "Client name is required"],
      trim: true,
    },
    clientDesignation: { type: String, default: "" },
    review: {
      type: String,
      required: [true, "Review text is required"],
      maxlength: [1000, "Review too long"],
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    avatar: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },
    videoTestimonial: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },
    projectRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Portfolio",
      default: null,
    },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Testimonial = mongoose.model("Testimonial", testimonialSchema);
export default Testimonial;