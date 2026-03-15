import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
    },
    phone: { type: String, trim: true, default: "" },
    subject: { type: String, default: "General Inquiry" },
    message: {
      type: String,
      required: [true, "Message is required"],
      maxlength: [2000, "Message too long"],
    },
    projectType: {
      type: String,
      enum: ["Residential", "Commercial", "Villa", "Office", "Other", ""],
      default: "",
    },
    budget: { type: String, default: "" },
    location: { type: String, default: "" },
    source: {
      type: String,
      enum: ["contact_form", "ai_chatbot", "consultation_request", "style_quiz", "Website Contact Form"],
      default: "contact_form",
    },
    status: {
      type: String,
      enum: ["new", "read", "replied", "converted"],
      default: "new",
    },
    adminNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

const Contact = mongoose.model("Contact", contactSchema);
export default Contact;
