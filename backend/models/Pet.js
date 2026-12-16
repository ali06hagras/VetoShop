const mongoose = require("mongoose");

const petSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
    },
    category: {
      type: String,
      required: true,
      enum: ["dogs", "cats", "birds"],
      trim: true,
    },
    listingType: {
      type: String,
      required: true,
      enum: ["sale", "adopt"],
      default: "sale",
    },
    age: {
      type: String,
      required: true,
      trim: true,
    },
    gender: {
      type: String,
      default: "Male",
      trim: true,
    },
    health: {
      type: String,
      default: "Vaccinated",
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: "images/animals/golden-retriever.jpg",
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Pet", petSchema);
