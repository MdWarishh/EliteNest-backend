import Theme from "../models/Theme.js";

export const getTheme = async (req, res) => {
  try {
    let theme = await Theme.findOne({ isActive: true });
    if (!theme) { theme = new Theme({}); await theme.save(); }
    res.json({ success: true, data: theme });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

export const getThemeCSS = async (req, res) => {
  try {
    let theme = await Theme.findOne({ isActive: true });
    if (!theme) { theme = new Theme({}); await theme.save(); }
    res.setHeader("Content-Type", "text/css");
    res.setHeader("Cache-Control", "no-cache");
    res.send(theme.cssVariables);
  } catch (err) { res.status(500).send(""); }
};

export const updateTheme = async (req, res) => {
  try {
    let theme = await Theme.findOne({ isActive: true });
    if (!theme) theme = new Theme({});

    const { colors, typography, layout, name } = req.body;

    if (name)       theme.name = name;
    if (colors)     Object.assign(theme.colors,     colors);
    if (typography) Object.assign(theme.typography, typography);
    if (layout)     Object.assign(theme.layout,     layout);

    // Mark nested objects as modified so Mongoose saves them
    theme.markModified("colors");
    theme.markModified("typography");
    theme.markModified("layout");

    await theme.save(); // triggers pre-save → rebuilds cssVariables

    res.json({ success: true, data: theme, message: "Theme updated!" });
  } catch (err) {
    console.error("Theme update error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const resetTheme = async (req, res) => {
  try {
    await Theme.deleteMany({});
    const theme = new Theme({});
    await theme.save();
    res.json({ success: true, data: theme, message: "Theme reset to defaults!" });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
