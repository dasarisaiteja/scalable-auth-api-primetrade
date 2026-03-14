// routes/tasks.js
// Defines URL paths for task CRUD

const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getAdminStats,
} = require("../controllers/taskController");
const { protect, authorize } = require("../middleware/auth");

// All task routes require the user to be logged in
// We apply "protect" middleware to ALL routes in this file
router.use(protect);

// Validation rules for creating/updating a task
const taskValidation = [
  body("title")
    .trim()
    .notEmpty().withMessage("Title is required")
    .isLength({ min: 3 }).withMessage("Title must be at least 3 characters")
    .isLength({ max: 100 }).withMessage("Title too long"),
  body("status")
    .optional()
    .isIn(["pending", "in-progress", "completed"])
    .withMessage("Status must be: pending, in-progress, or completed"),
  body("priority")
    .optional()
    .isIn(["low", "medium", "high"])
    .withMessage("Priority must be: low, medium, or high"),
];

// Admin-only stats route
// GET /api/v1/tasks/admin/stats
router.get("/admin/stats", authorize("admin"), getAdminStats);

// GET    /api/v1/tasks       — get all tasks (filtered by role)
// POST   /api/v1/tasks       — create a new task
router.route("/").get(getTasks).post(taskValidation, createTask);

// GET    /api/v1/tasks/:id   — get single task
// PUT    /api/v1/tasks/:id   — update task
// DELETE /api/v1/tasks/:id   — delete task
router
  .route("/:id")
  .get(getTask)
  .put(taskValidation, updateTask)
  .delete(deleteTask);

module.exports = router;