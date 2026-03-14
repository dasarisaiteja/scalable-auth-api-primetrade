// middleware/auth.js
// These are "guards" that protect our routes

const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ─── protect ───────────────────────────────────────────────
// This middleware checks: "Is the user logged in?"
// Add this to any route that requires login
const protect = async (req, res, next) => {
  let token;

  // JWT is sent in the Authorization header as: "Bearer <token>"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1]; // grab just the token part
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. Please log in.",
    });
  }

  try {
    // Verify the token is valid and not expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the user object to the request so routes can use it
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists.",
      });
    }

    next(); // ✅ All good, proceed to the route
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please log in again.",
    });
  }
};

// ─── authorize ─────────────────────────────────────────────
// This middleware checks: "Does the user have the right role?"
// Usage: authorize("admin") — only admins can pass
// Usage: authorize("admin", "user") — both can pass
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Only ${roles.join(", ")} can do this.`,
      });
    }
    next(); // ✅ Role is allowed, proceed
  };
};

module.exports = { protect, authorize };