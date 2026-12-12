require("dotenv").config();
// Must be loaded before the routes: lets Express 4 forward errors thrown or
// rejected inside async route handlers to the error handler below, instead of
// leaving the request hanging (or crashing the process on an unhandled rejection).
require("express-async-errors");
const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");

// Fail fast on a missing secret. Without this the server boots fine and then
// every login/register request fails with a confusing 500.
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set. Set it in the environment and restart.");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Set it in the environment and restart.");
  process.exit(1);
}

const authRoutes = require("./routes/auth");
const transactionRoutes = require("./routes/transactions");

const app = express();

// Behind a platform proxy (Railway, Render, Fly, ...) this makes req.ip and
// req.protocol reflect the real client rather than the proxy.
app.set("trust proxy", 1);

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);

// Unknown /api routes get a JSON 404 instead of falling through to the SPA.
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found." });
});

// Single-container deployment: if the built frontend is present (the Docker
// image copies it to ./public), serve it from the same origin as the API.
const publicDir = path.join(__dirname, "..", "public");
if (fs.existsSync(path.join(publicDir, "index.html"))) {
  app.use(express.static(publicDir));
  // Client-side routes (/login, /register, ...) all serve the SPA shell.
  app.get("*", (req, res) => {
    res.sendFile(path.join(publicDir, "index.html"));
  });
}

// Centralized error handler so an unexpected error in any route returns
// JSON instead of crashing the process or leaking a stack trace.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

const PORT = process.env.PORT || 4000;
const server = app.listen(PORT, () => {
  console.log(`Finance Tracker API running on port ${PORT}`);
});

// Platforms stop containers with SIGTERM; close the server so in-flight
// requests finish before the process exits.
function shutdown(signal) {
  console.log(`${signal} received, shutting down.`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
