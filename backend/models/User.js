// models/User.js
// This defines what a "User" looks like in our database

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Define the shape of a user document
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true, // removes extra spaces
      minlength: [2, "Name must be at least 2 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // no two users can have the same email
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // don't return password in queries by default
    },
    role: {
      type: String,
      enum: ["user", "admin"], // only these two values allowed
      default: "user",
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

// Hash password BEFORE saving to database
// This runs automatically whenever we save a user
userSchema.pre("save", async function (next) {
  // Only hash if password was changed (not on every save)
  if (!this.isModified("password")) return next();

  // bcrypt "salt rounds" = 12 means very secure hashing
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Method to check if a password is correct
// Called during login: user.matchPassword("plaintext") → true/false
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);