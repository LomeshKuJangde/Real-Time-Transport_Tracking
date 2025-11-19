// Driver.js
const mongoose = require("mongoose");

const DriverSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phoneNumber: { type: String, required: true, unique: true, trim: true },
    age: { type: Number, required: true },
    licenseNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    licenseExpiryDate: { type: Date, required: true },
    totalExperience: { type: Number, required: true }, // in years
    dateOfJoining: { type: Date, required: true },
    referenceNotes: { type: String, trim: true },
    address: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["active", "inactive", "on-leave"],
      default: "inactive",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Driver", DriverSchema);
