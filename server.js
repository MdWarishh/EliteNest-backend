// server.js
// Entry point — DB connect karo aur server start karo

import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/database.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "EliteNest API is running 🚀",
  });
});

  app.listen(PORT, () => {
    console.log(`
  ╔══════════════════════════════════════╗
  ║   EliteNest Backend Server Running   ║
  ║   Port : ${PORT}                        ║
  ║   Mode : ${process.env.NODE_ENV?.padEnd(12)}     ║
  ╚══════════════════════════════════════╝
    `);
  });
};

startServer();