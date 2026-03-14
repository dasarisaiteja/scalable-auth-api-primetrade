// controllers/taskController.js
// Handles full CRUD for Tasks

const { validationResult } = require("express-validator");
const Task = require("../models/Task");

// ─── GET /api/v1/tasks ─────────────────────────────────────
// Regular users see only THEIR tasks
// Admins see ALL tasks
exports.getTasks = async (req, res, next) => {
  try {
    // Build query based on role
    const filter = req.user.role === "admin" ? {} : { user: req.user._id };

    // Support filtering by status or priority via query params
    // e.g., /api/v1/tasks?status=pending&priority=high
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;

    const tasks = await Task.find(filter)
      .populate("user", "name email") // replace user ID with name & email
      .sort({ createdAt: -1 }); // newest first

    res.json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/v1/tasks/:id ─────────────────────────────────
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate(
      "user",
      "name email"
    );

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    // Users can only see their own tasks (admins can see any)
    if (
      req.user.role !== "admin" &&
      task.user._id.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized to view this task" });
    }

    res.json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// ─── POST /api/v1/tasks ────────────────────────────────────
exports.createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({ success: false, message: errors.array()[0].msg });
    }

    const { title, description, status, priority } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      user: req.user._id, // attach to logged-in user
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully!",
      task,
    });
  } catch (error) {
    next(error);
  }
};

// ─── PUT /api/v1/tasks/:id ─────────────────────────────────
exports.updateTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({ success: false, message: errors.array()[0].msg });
    }

    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    // Only the owner or an admin can update
    if (
      req.user.role !== "admin" &&
      task.user.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized to update this task" });
    }

    const { title, description, status, priority } = req.body;

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, status, priority },
      {
        new: true, // return the updated document
        runValidators: true, // run schema validators on update too
      }
    );

    res.json({ success: true, message: "Task updated!", task });
  } catch (error) {
    next(error);
  }
};

// ─── DELETE /api/v1/tasks/:id ──────────────────────────────
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    // Only the owner or an admin can delete
    if (
      req.user.role !== "admin" &&
      task.user.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized to delete this task" });
    }

    await task.deleteOne();

    res.json({ success: true, message: "Task deleted successfully!" });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/v1/tasks/admin/all ──────────────────────────
// Admin-only: Get stats about all tasks
exports.getAdminStats = async (req, res, next) => {
  try {
    const totalTasks = await Task.countDocuments();
    const pending = await Task.countDocuments({ status: "pending" });
    const inProgress = await Task.countDocuments({ status: "in-progress" });
    const completed = await Task.countDocuments({ status: "completed" });
    const totalUsers = await require("../models/User").countDocuments();

    res.json({
      success: true,
      stats: { totalTasks, pending, inProgress, completed, totalUsers },
    });
  } catch (error) {
    next(error);
  }
};