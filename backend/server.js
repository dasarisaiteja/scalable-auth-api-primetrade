// server.js
// The main entry point of the backend app
// This sets up Express, connects to DB, and registers all routes

require("dotenv").config(); // load .env variables first
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const path = require("path");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

// ─── Connect to Database ────────────────────────────────────
connectDB();

// ─── Create Express App ─────────────────────────────────────
const app = express();

// ─── Middleware ─────────────────────────────────────────────

// Allow requests from our React frontend
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Parse JSON request bodies
app.use(express.json({ limit: "10kb" })); // limit body size for security

// Log HTTP requests in development
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Rate limiting — prevents brute force attacks
// Max 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: {
    success: false,
    message: "Too many requests. Please try again after 15 minutes.",
  },
});
app.use("/api", limiter); // apply only to /api routes

// ─── API Documentation ──────────────────────────────────────
// Visit http://localhost:5000/api-docs to see Swagger UI
const swaggerDocument = YAML.load(path.join(__dirname, "swagger.yaml"));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// ─── Routes ─────────────────────────────────────────────────
// All routes are prefixed with /api/v1 (API versioning)
app.use("/api/v1/auth", require("./routes/auth"));
app.use("/api/v1/tasks", require("./routes/tasks"));

// Health check route
app.get("/api/v1/health", (req, res) => {
  res.json({
    success: true,
    message: "🚀 TaskAPI is running!",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// Handle undefined routes
app.all("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// ─── Global Error Handler ───────────────────────────────────
// Must be AFTER all routes
app.use(errorHandler);

// ─── Start Server ───────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 API Docs: http://localhost:${PORT}/api-docs`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}\n`);
});