const mongoose = require("mongoose");

const adoptionRequestSchema = new mongoose.Schema(
  {
    animalName: {
      type: String,
      required: true,
      trim: true,
    },
    animalId: {
      type: String,
      default: "",
      trim: true,
    },
    applicantName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    homeDetails: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AdoptionRequest", adoptionRequestSchema);
