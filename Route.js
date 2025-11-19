// Route.js
const mongoose = require("mongoose");

const RouteSchema = new mongoose.Schema(
  {
    routeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    startLocation: { type: String, required: true },
    endLocation: { type: String, required: true },
    stops: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Stop",
      },
    ],
    distance: { type: Number, required: true },
    estimatedTime: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Route", RouteSchema);
