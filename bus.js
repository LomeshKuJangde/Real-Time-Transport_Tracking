// Bus.js
const mongoose = require("mongoose");

const BusSchema = new mongoose.Schema(
  {
    registrationNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    fleetCategory: { type: String, required: true },
    model: { type: String, required: true },
    busCoach: { type: String, required: true },
    fuelType: { type: String, required: true },
    emissionStandards: { type: String, required: true },
    chassisNo: { type: String, required: true, unique: true },
    engineNo: { type: String, required: true, unique: true },
    registrationExpiryDate: { type: Date, required: true },
    busColor: { type: String, default: "#F399EB" },
    apiUrl: { type: String },
    apiUsername: { type: String },
    apiPassword: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
); // Adds createdAt and updatedAt timestamps

module.exports = mongoose.model("Bus", BusSchema);
