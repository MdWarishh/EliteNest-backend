// src/controllers/portfolio/index.js
// Route file mein sirf yahi ek import karo

export { getAllPortfolios, getPortfolioBySlug, getAllPortfoliosAdmin } from "./portfolio.query.controller.js";

export { createPortfolio, updatePortfolio, deletePortfolio, toggleFeatured } from "./portfolio.mutation.controller.js";

export { uploadImages, deleteImage, addBeforeAfter } from "./portfolio.media.controller.js";