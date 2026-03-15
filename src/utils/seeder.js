// src/utils/seeder.js
// Initial database setup — sirf ek baar run karo
// Command: node src/utils/seeder.js

import "dotenv/config";
import mongoose from "mongoose";
import Admin from "../models/Admin.js";
import Category from "../models/Category.js";
import HomeContent from "../models/HomeContent.js";
import Service from "../models/Service.js";

// ─── DB Connect ───────────────────────────────────────
const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("✅ MongoDB Connected for seeding");
};

// ─── Seed Functions ───────────────────────────────────

const seedAdmin = async () => {
  const exists = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
  if (exists) return console.log("⚠️  Admin already exists, skipping...");

  await Admin.create({
    name: "EliteNest Admin",
    email: process.env.ADMIN_EMAIL || "admin@elitenest.com",
    password: process.env.ADMIN_PASSWORD || "Admin@123456",
    role: "superadmin",
  });

  console.log("✅ Admin created");
  console.log(`   Email    : ${process.env.ADMIN_EMAIL}`);
  console.log(`   Password : ${process.env.ADMIN_PASSWORD}`);
};

const seedCategories = async () => {
  const count = await Category.countDocuments();
  if (count > 0) return console.log("⚠️  Categories already exist, skipping...");

 const categories = [
  { name: "Living Room", slug: "living-room", icon: "🛋️", sortOrder: 1 },
  { name: "Bedroom", slug: "bedroom", icon: "🛏️", sortOrder: 2 },
  { name: "Modular Kitchen", slug: "modular-kitchen", icon: "🍳", sortOrder: 3 },
  { name: "Villa", slug: "villa", icon: "🏡", sortOrder: 4 },
  { name: "Office", slug: "office", icon: "💼", sortOrder: 5 },
  { name: "Bathroom", slug: "bathroom", icon: "🚿", sortOrder: 6 },
  { name: "Dining Room", slug: "dining-room", icon: "🍽️", sortOrder: 7 },
  { name: "Kids Room", slug: "kids-room", icon: "🎨", sortOrder: 8 }
];

  await Category.insertMany(categories);
  console.log(`✅ ${categories.length} categories created`);
};

const seedServices = async () => {
  const count = await Service.countDocuments();
  if (count > 0) return console.log("⚠️  Services already exist, skipping...");

 const services = [
  {
    title: "Residential Interior Design",
    slug: "residential-interior-design",
    icon: "🏠",
    shortDescription: "Transform your home into a masterpiece",
    description: "Complete interior design solutions for apartments, villas, and independent homes.",
    features: ["Space Planning", "3D Visualization", "Material Selection", "Project Management"],
    sortOrder: 1,
  },
  {
    title: "Commercial Interior Design",
    slug: "commercial-interior-design",
    icon: "🏢",
    shortDescription: "Elevate your business environment",
    description: "Creating inspiring commercial spaces that enhance productivity and brand identity.",
    features: ["Office Design", "Retail Spaces", "Restaurants & Cafes", "Brand Integration"],
    sortOrder: 2,
  },
  {
    title: "Modular Kitchen Design",
    slug: "modular-kitchen-design",
    icon: "🍳",
    shortDescription: "Functional kitchens with premium finishes",
    description: "Custom modular kitchen solutions combining aesthetics with functionality.",
    features: ["Custom Layouts", "Premium Materials", "Smart Storage", "Appliance Integration"],
    sortOrder: 3,
  },
  {
    title: "AI-Powered Consultation",
    slug: "ai-powered-consultation",
    icon: "🤖",
    shortDescription: "Design assistance powered by artificial intelligence",
    description: "Use our AI tools to visualize your dream space.",
    features: ["Room Visualization", "Style Analysis", "Budget Estimation", "Color Palette Generator"],
    sortOrder: 4,
    isFeatured: true,
  },
  {
    title: "Turnkey Projects",
    slug: "turnkey-projects",
    icon: "🔑",
    shortDescription: "Complete end-to-end design and execution",
    description: "From concept to completion.",
    features: ["Design + Execution", "Vendor Management", "Quality Control", "Timely Delivery"],
    sortOrder: 5,
  },
  {
    title: "Virtual Consultation",
    slug: "virtual-consultation",
    icon: "💻",
    shortDescription: "Professional design advice from anywhere",
    description: "Get expert consultation via video call.",
    features: ["Video Consultation", "Digital Mood Boards", "Online Approvals", "Remote Management"],
    sortOrder: 6,
  }
];
  await Service.insertMany(services);
  console.log(`✅ ${services.length} services created`);
};

const seedHomeContent = async () => {
  await HomeContent.getSingleton();
  console.log("✅ Home content singleton ready");
};

// ─── Run ──────────────────────────────────────────────
const runSeeder = async () => {
  try {
    await connectDB();
    console.log("\n🌱 Starting EliteNest database seeding...\n");

    await seedAdmin();
    await seedCategories();
    await seedServices();
    await seedHomeContent();

    console.log("\n🎉 Seeding complete! EliteNest backend is ready.");
    console.log("═══════════════════════════════════════");
    console.log("  1. npm run dev   → server start karo");
    console.log("  2. POST /api/auth/login → admin login");
    console.log("  3. GET  /api/health     → health check");
    console.log("═══════════════════════════════════════\n");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error.message);
    process.exit(1);
  }
};

runSeeder();