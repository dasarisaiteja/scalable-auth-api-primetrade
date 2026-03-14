// routes/auth.js
// Defines URL paths for authentication

const express = require("express");
const router = express.Router();
const { body } = require("express-validator"); // input validation
const { register, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

// Validation rules for registration
const registerValidation = [
  body("name")
    .trim()
    .notEmpty().withMessage("Name is required")
    .isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),
  body("email")
    .trim()
    .isEmail().withMessage("Please enter a valid email")
    .normalizeEmail(), // converts to lowercase
  body("password")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];

// Validation rules for login
const loginValidation = [
  body("email").trim().isEmail().withMessage("Please enter a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
];

// POST /api/v1/auth/register
router.post("/register", registerValidation, register);

// POST /api/v1/auth/login
router.post("/login", loginValidation, login);

// GET /api/v1/auth/me  — requires login (protect middleware)
router.get("/me", protect, getMe);

module.exports = router;