const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    meta: {
      type: String,
      default: "Local Guide · 27 reviews",
      trim: true,
    },
    rating: {
      type: Number,
      default: 5,
      min: 1,
      max: 5,
    },
    dateLabel: {
      type: String,
      default: "6 months ago",
      trim: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    avatar: {
      type: String,
      default: "images/avatar-1.jpg",
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);
