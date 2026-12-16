const mongoose = require("mongoose");

const vetSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    specialty: {
      type: String,
      required: true,
      trim: true,
    },
    experience: {
      type: String,
      required: true,
      trim: true,
    },
    schedule: {
      type: String,
      required: true,
      trim: true,
    },
    branch: {
      type: String,
      default: "Smouha",
      trim: true,
    },
    image: {
      type: String,
      default: "images/vet-mona.jpg",
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Vet", vetSchema);
