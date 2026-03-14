// controllers/authController.js
// Handles: Register, Login, Get current user

const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const User = require("../models/User");

// Helper: Generate a JWT token for a user
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId }, // payload: what we store in the token
    process.env.JWT_SECRET, // secret key to sign the token
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" } // token expires in 7 days
  );
};

// ─── POST /api/v1/auth/register ────────────────────────────
exports.register = async (req, res, next) => {
  try {
    // Check if request body has validation errors (from express-validator)
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg, // show first error
        errors: errors.array(),
      });
    }

    const { name, email, password, role } = req.body;

    // Don't allow users to self-assign admin role
    const safeRole = role === "admin" ? "user" : role || "user";

    // Create the user (password gets hashed automatically via model hook)
    const user = await User.create({ name, email, password, role: safeRole });

    // Generate JWT
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Account created successfully!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error); // pass to central error handler
  }
};

// ─── POST /api/v1/auth/login ───────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    const { email, password } = req.body;

    // Find user by email — we need password so we use .select("+password")
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password", // vague on purpose (security)
      });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/v1/auth/me ───────────────────────────────────
// Protected route — returns the currently logged-in user
exports.getMe = async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt,
    },
  });
};