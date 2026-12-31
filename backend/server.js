require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysqlConnect = require("./config/conn");
const adminRouter = require("./router/admin.route.js");
const apiRouter = require("./router/index.js");

const app = express();
const port = process.env.PORT || 5000;

// Allow requests from the deployed frontend and local dev
const allowedOrigins = [
  process.env.FRONTEND_URL,             // set on Render: https://portek.vercel.app
  "https://portek.vercel.app",          // hardcoded fallback
  "http://localhost:5173",              // local Vite dev
  "http://localhost:3000",
].filter(Boolean);

// Also support any Vercel preview URL for the same project
const VERCEL_PREVIEW = /^https:\/\/portek[a-z0-9-]*\.vercel\.app$/;

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server / curl (no origin header)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || VERCEL_PREVIEW.test(origin)) {
        return callback(null, true);
      }
      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

app.use("/api", apiRouter);
app.use("/api", adminRouter);

mysqlConnect()
  .then(() => console.log("Database pool ready"))
  .catch((err) => console.error("Database connection error", err));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Portek API is running" });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);

  // Keep-alive: ping self every 10 minutes to prevent Render free tier spin-down
  if (process.env.NODE_ENV === "production") {
    const selfUrl = process.env.RENDER_EXTERNAL_URL || `https://portek-backend.onrender.com`;
    setInterval(() => {
      fetch(`${selfUrl}/api/health`)
        .then(() => console.log("Keep-alive ping sent"))
        .catch(() => {});
    }, 10 * 60 * 1000); // every 10 minutes
  }
});
