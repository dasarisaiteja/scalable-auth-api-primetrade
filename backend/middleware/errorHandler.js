// middleware/errorHandler.js
// A central place to handle ALL errors in the app
// Instead of writing error responses in every route, we use this

const errorHandler = (err, req, res, next) => {
  // Log the error in development mode
  if (process.env.NODE_ENV === "development") {
    console.error("💥 Error:", err.stack);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong on the server";

  // ── Handle specific MongoDB/Mongoose errors ──────────────

  // Duplicate key error (e.g., email already exists)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists. Please use a different one.`;
    statusCode = 400;
  }

  // Invalid MongoDB ObjectId (e.g., /tasks/not-a-valid-id)
  if (err.name === "CastError") {
    message = `Invalid ${err.path}: ${err.value}`;
    statusCode = 400;
  }

  // Mongoose validation errors (e.g., required field missing)
  if (err.name === "ValidationError") {
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
    statusCode = 400;
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    message = "Invalid token. Please log in again.";
    statusCode = 401;
  }
  if (err.name === "TokenExpiredError") {
    message = "Token expired. Please log in again.";
    statusCode = 401;
  }

  // Send the error response
  res.status(statusCode).json({
    success: false,
    message,
    // Only show stack trace in development (never in production!)
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;