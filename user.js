// User.js
const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true, // Each email must be unique
    trim: true, // Removes whitespace
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
});

// Create and export the model
module.exports = mongoose.model("User", UserSchema);
