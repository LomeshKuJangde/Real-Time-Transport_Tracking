// Notification.js
const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  priority: {
    type: String,
    enum: ["normal", "high", "emergency"],
    default: "normal",
  },
  sentAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Notification", NotificationSchema);
