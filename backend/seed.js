require("dotenv").config();
const mongoose = require("mongoose");
const Pet = require("./models/Pet");
const Product = require("./models/Product");
const Review = require("./models/Review");
const Vet = require("./models/Vet");
const { pets, products, reviews, vets } = require("./data");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/veto";

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB:", MONGO_URI);

    await Pet.deleteMany({});
    await Product.deleteMany({});
    await Review.deleteMany({});
    await Vet.deleteMany({});

    const insertedPets = await Pet.insertMany(pets);
    const insertedProducts = await Product.insertMany(products);
    const insertedReviews = await Review.insertMany(reviews);
    const insertedVets = await Vet.insertMany(vets);

    console.log("Seeded " + insertedPets.length + " pets");
    console.log("Seeded " + insertedProducts.length + " products");
    console.log("Seeded " + insertedReviews.length + " reviews");
    console.log("Seeded " + insertedVets.length + " vets");

    await mongoose.disconnect();
    console.log("Seed complete.");
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exit(1);
  }
}

seedDatabase();
