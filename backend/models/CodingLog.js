const mongoose = require("mongoose");

const codingLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number, // in minutes
      required: true,
      min: 1,
      max: 720, // 12 hours max (12 * 60)
    },
    language: {
      type: String,
      required: true,
      trim: true,
    },
    activityType: {
      type: String,
      enum: ["Practice", "Project", "Debugging"],
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate log for same user & same date, { unique: true }
codingLogSchema.index({ userId: 1, date: 1 });

module.exports = mongoose.model("CodingLog", codingLogSchema);
