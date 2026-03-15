import mongoose from "mongoose";

const themeSchema = new mongoose.Schema({
  name:     { type: String, default: "EliteNest Theme" },
  isActive: { type: Boolean, default: true },

  colors: {
    primaryGold:      { type: String, default: "#b8934a" },
    primaryGoldLight: { type: String, default: "#d4ad6f" },
    bgMain:           { type: String, default: "#f7f4ef" },
    bgAlt:            { type: String, default: "#f0ebe2" },
    bgCard:           { type: String, default: "#ffffff" },
    bgDark:           { type: String, default: "#1a1612" },
    textPrimary:      { type: String, default: "#1a1612" },
    textSecondary:    { type: String, default: "#6b5e52" },
    textMuted:        { type: String, default: "#a8998a" },
    textLight:        { type: String, default: "#ffffff" },
    borderColor:      { type: String, default: "#e5ddd3" },
  },

  typography: {
    headingFont:   { type: String, default: "Cormorant Garamond" },
    bodyFont:      { type: String, default: "DM Sans" },
    baseFontSize:  { type: String, default: "16px" },
    headingWeight: { type: String, default: "300" },
  },

  layout: {
    borderRadius:   { type: String, default: "12px" },
    sectionPadding: { type: String, default: "100px" },
    maxWidth:       { type: String, default: "1280px" },
  },

  cssVariables: { type: String, default: "" },
}, { timestamps: true });

// Helper: hex to rgba
const hexAlpha = (hex, alpha) => {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${alpha})`;
};

themeSchema.pre("save", function () {
  const c = this.colors;
  const t = this.typography;
  const l = this.layout;

  // Try to compute gold-muted safely
  let goldMuted = `${c.primaryGold}1e`; // hex alpha fallback
  try { goldMuted = hexAlpha(c.primaryGold, 0.12); } catch(e) {}

  this.cssVariables = `
:root {
  /* ── Brand Colors ── */
  --pub-gold:        ${c.primaryGold};
  --pub-gold-light:  ${c.primaryGoldLight};
  --pub-gold-muted:  ${goldMuted};

  /* ── Backgrounds ── */
  --pub-bg:          ${c.bgMain};
  --pub-bg-alt:      ${c.bgAlt};
  --pub-bg-card:     ${c.bgCard};
  --pub-bg-dark:     ${c.bgDark};

  /* ── Text ── */
  --pub-text:        ${c.textPrimary};
  --pub-text-sec:    ${c.textSecondary};
  --pub-text-muted:  ${c.textMuted};
  --pub-text-light:  ${c.textLight};

  /* ── UI ── */
  --pub-border:      ${c.borderColor};
  --pub-radius:      ${l.borderRadius};
  --pub-section-padding: ${l.sectionPadding};
  --pub-max-width:   ${l.maxWidth};

  /* ── Typography ── */
  --font-heading:    '${t.headingFont}', serif;
  --font-body:       '${t.bodyFont}', sans-serif;
  --font-base-size:  ${t.baseFontSize};
  --font-heading-weight: ${t.headingWeight};
}`.trim();
});

export default mongoose.model("Theme", themeSchema);
