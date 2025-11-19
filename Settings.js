// Settings.js
const mongoose = require("mongoose");

const SettingsSchema = new mongoose.Schema(
  {
    corporationName: { type: String, default: "My Transport Corp" },
    address: { type: String, default: "" },
    contactEmail: { type: String, default: "" },
    googleApiKey: { type: String, default: "" },
    logoUrl: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Settings", SettingsSchema);
