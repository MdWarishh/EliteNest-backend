// src/routes/index.js
// Saari routes ka single registration point
// app.js mein sirf yahi ek import karo

import authRoutes from "./auth.routes.js";
import portfolioRoutes from "./portfolio.routes.js";
import categoryRoutes from "./category.routes.js";
import homeRoutes from "./home.routes.js";
import themeRoutes from "./theme.routes.js";
import testimonialRoutes from "./testimonial.routes.js";
import blogRoutes from "./blog.routes.js";
import contactRoutes from "./contact.routes.js";
import serviceRoutes from "./service.routes.js";
import teamRoutes from "./team.routes.js";
import aiRoutes from "./ai.routes.js";
import uploadRoutes from "./upload.routes.js";
import aboutRoutes from "./about.routes.js";


const registerRoutes = (app) => {
  app.use("/api/auth", authRoutes);
  app.use("/api/portfolio", portfolioRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/home", homeRoutes);
  app.use("/api/theme", themeRoutes);
  app.use("/api/testimonials", testimonialRoutes);
  app.use("/api/blogs", blogRoutes);
  app.use("/api/contact", contactRoutes);
  app.use("/api/services", serviceRoutes);
  app.use("/api/team", teamRoutes);
  app.use("/api/ai", aiRoutes);
  app.use("/api/upload", uploadRoutes);
  app.use("/api/about", aboutRoutes);
};

export default registerRoutes;
