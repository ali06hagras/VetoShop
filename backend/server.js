require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const Pet = require("./models/Pet");
const Product = require("./models/Product");
const Appointment = require("./models/Appointment");
const AdoptionRequest = require("./models/AdoptionRequest");
const Order = require("./models/Order");
const Review = require("./models/Review");
const Vet = require("./models/Vet");

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/veto";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "frontend")));

function isBlank(val) {
  return typeof val !== "string" || val.trim() === "";
}

function buildTag(category, petType) {
  const catNames = {
    food: "Food",
    litter: "Litter",
    toys: "Toys",
    accessories: "Accessories",
  };
  const petLabel = petType
    .split(" ")
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" and ");
  return (catNames[category] || category) + " · " + petLabel;
}

app.get("/api/pets", async (req, res) => {
  try {
    const query = {};
    if (typeof req.query.category === "string" && req.query.category.trim() !== "" && req.query.category !== "all") {
      query.category = req.query.category.trim().toLowerCase();
    }
    if (typeof req.query.listingType === "string" && req.query.listingType.trim() !== "" && req.query.listingType !== "all") {
      query.listingType = req.query.listingType.trim().toLowerCase();
    }
    if (typeof req.query.search === "string" && req.query.search.trim() !== "") {
      query.name = { $regex: req.query.search.trim(), $options: "i" };
    }

    const pets = await Pet.find(query).sort({ createdAt: -1, _id: -1 });
    res.json(pets);
  } catch (err) {
    res.status(500).json({ error: "Could not load pets" });
  }
});

app.get("/api/pets/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid pet id" });
  }

  try {
    const pet = await Pet.findById(id);
    if (!pet) {
      return res.status(404).json({ error: "Pet not found" });
    }
    res.json(pet);
  } catch (err) {
    res.status(500).json({ error: "Could not fetch pet" });
  }
});

app.post("/api/pets", async (req, res) => {
  const body = req.body || {};

  if (
    isBlank(body.name) ||
    isBlank(body.category) ||
    isBlank(body.age) ||
    isBlank(body.description) ||
    body.price === undefined ||
    body.price === "" ||
    Number.isNaN(Number(body.price)) ||
    Number(body.price) < 0
  ) {
    return res.status(400).json({ error: "Name, category, age, valid price and description are required" });
  }

  const data = {
    name: body.name.trim(),
    category: body.category.trim().toLowerCase(),
    listingType: !isBlank(body.listingType) ? body.listingType.trim().toLowerCase() : "sale",
    age: body.age.trim(),
    gender: !isBlank(body.gender) ? body.gender.trim() : "Male",
    health: !isBlank(body.health) ? body.health.trim() : "Vaccinated",
    price: Number(body.price),
    description: body.description.trim(),
  };

  if (!isBlank(body.image)) {
    data.image = body.image.trim();
  }

  try {
    const pet = await Pet.create(data);
    res.status(201).json(pet);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/pets/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid pet id" });
  }

  const body = req.body || {};
  const updates = {};

  if ("name" in body) {
    if (isBlank(body.name)) {
      return res.status(400).json({ error: "Name cannot be blank" });
    }
    updates.name = body.name.trim();
  }
  if ("category" in body) {
    if (isBlank(body.category)) {
      return res.status(400).json({ error: "Category cannot be blank" });
    }
    updates.category = body.category.trim().toLowerCase();
  }
  if ("listingType" in body) {
    if (isBlank(body.listingType)) {
      return res.status(400).json({ error: "Listing type cannot be blank" });
    }
    updates.listingType = body.listingType.trim().toLowerCase();
  }
  if ("age" in body) {
    if (isBlank(body.age)) {
      return res.status(400).json({ error: "Age cannot be blank" });
    }
    updates.age = body.age.trim();
  }
  if ("gender" in body && typeof body.gender === "string") {
    updates.gender = body.gender.trim() || "Male";
  }
  if ("health" in body && typeof body.health === "string") {
    updates.health = body.health.trim() || "Vaccinated";
  }
  if ("price" in body) {
    if (body.price === "" || Number.isNaN(Number(body.price)) || Number(body.price) < 0) {
      return res.status(400).json({ error: "Price must be a valid non-negative number" });
    }
    updates.price = Number(body.price);
  }
  if ("description" in body) {
    if (isBlank(body.description)) {
      return res.status(400).json({ error: "Description cannot be blank" });
    }
    updates.description = body.description.trim();
  }
  if ("image" in body && typeof body.image === "string" && body.image.trim() !== "") {
    updates.image = body.image.trim();
  }

  try {
    const updated = await Pet.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ error: "Pet not found" });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/pets/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid pet id" });
  }

  try {
    const deleted = await Pet.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Pet not found" });
    }
    res.json({ message: "Pet deleted", _id: deleted._id });
  } catch (err) {
    res.status(500).json({ error: "Could not delete pet" });
  }
});

app.get("/api/products", async (req, res) => {
  try {
    const query = {};
    if (typeof req.query.category === "string" && req.query.category.trim() !== "" && req.query.category !== "all") {
      query.category = req.query.category.trim().toLowerCase();
    }
    if (typeof req.query.pet === "string" && req.query.pet.trim() !== "" && req.query.pet !== "all") {
      query.petType = { $regex: req.query.pet.trim(), $options: "i" };
    }
    if (typeof req.query.search === "string" && req.query.search.trim() !== "") {
      query.name = { $regex: req.query.search.trim(), $options: "i" };
    }

    const products = await Product.find(query).sort({ createdAt: -1, _id: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Could not load products" });
  }
});

app.get("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid product id" });
  }

  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Could not fetch product" });
  }
});

app.post("/api/products", async (req, res) => {
  const body = req.body || {};

  if (
    isBlank(body.name) ||
    isBlank(body.category) ||
    isBlank(body.petType) ||
    isBlank(body.description) ||
    body.price === undefined ||
    body.price === "" ||
    Number.isNaN(Number(body.price)) ||
    Number(body.price) < 0
  ) {
    return res.status(400).json({ error: "Name, category, petType, valid price and description are required" });
  }

  const category = body.category.trim().toLowerCase();
  const petType = body.petType.trim().toLowerCase();

  const data = {
    name: body.name.trim(),
    category: category,
    petType: petType,
    tag: !isBlank(body.tag) ? body.tag.trim() : buildTag(category, petType),
    price: Number(body.price),
    description: body.description.trim(),
  };

  if (!isBlank(body.image)) {
    data.image = body.image.trim();
  }

  try {
    const product = await Product.create(data);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid product id" });
  }

  const body = req.body || {};
  const updates = {};

  if ("name" in body) {
    if (isBlank(body.name)) {
      return res.status(400).json({ error: "Name cannot be blank" });
    }
    updates.name = body.name.trim();
  }
  if ("category" in body) {
    if (isBlank(body.category)) {
      return res.status(400).json({ error: "Category cannot be blank" });
    }
    updates.category = body.category.trim().toLowerCase();
  }
  if ("petType" in body) {
    if (isBlank(body.petType)) {
      return res.status(400).json({ error: "Pet type cannot be blank" });
    }
    updates.petType = body.petType.trim().toLowerCase();
  }
  if ("tag" in body && typeof body.tag === "string" && body.tag.trim() !== "") {
    updates.tag = body.tag.trim();
  } else if (updates.category && updates.petType) {
    updates.tag = buildTag(updates.category, updates.petType);
  }
  if ("price" in body) {
    if (body.price === "" || Number.isNaN(Number(body.price)) || Number(body.price) < 0) {
      return res.status(400).json({ error: "Price must be a valid non-negative number" });
    }
    updates.price = Number(body.price);
  }
  if ("description" in body) {
    if (isBlank(body.description)) {
      return res.status(400).json({ error: "Description cannot be blank" });
    }
    updates.description = body.description.trim();
  }
  if ("image" in body && typeof body.image === "string" && body.image.trim() !== "") {
    updates.image = body.image.trim();
  }

  try {
    const updated = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid product id" });
  }

  try {
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json({ message: "Product deleted", _id: deleted._id });
  } catch (err) {
    res.status(500).json({ error: "Could not delete product" });
  }
});

app.get("/api/appointments", async (req, res) => {
  try {
    const list = await Appointment.find().sort({ createdAt: -1, _id: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Could not load appointments" });
  }
});

app.post("/api/appointments", async (req, res) => {
  const body = req.body || {};

  if (
    isBlank(body.ownerName) ||
    isBlank(body.phone) ||
    isBlank(body.email) ||
    isBlank(body.petName) ||
    isBlank(body.petType) ||
    isBlank(body.service) ||
    isBlank(body.branch) ||
    isBlank(body.date) ||
    isBlank(body.time)
  ) {
    return res.status(400).json({ error: "All required appointment fields must be provided" });
  }

  try {
    const created = await Appointment.create({
      ownerName: body.ownerName.trim(),
      phone: body.phone.trim(),
      email: body.email.trim(),
      petName: body.petName.trim(),
      petType: body.petType.trim(),
      service: body.service.trim(),
      vet: !isBlank(body.vet) ? body.vet.trim() : "Any available vet",
      branch: body.branch.trim(),
      date: body.date.trim(),
      time: body.time.trim(),
      fee: Number(body.fee) || 0,
      notes: typeof body.notes === "string" ? body.notes.trim() : "",
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/adoptions", async (req, res) => {
  try {
    const list = await AdoptionRequest.find().sort({ createdAt: -1, _id: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Could not load adoption requests" });
  }
});

app.post("/api/adoptions", async (req, res) => {
  const body = req.body || {};

  if (
    isBlank(body.animalName) ||
    isBlank(body.applicantName) ||
    isBlank(body.phone) ||
    isBlank(body.homeDetails)
  ) {
    return res.status(400).json({ error: "Animal name, your name, phone and home details are required" });
  }

  try {
    const created = await AdoptionRequest.create({
      animalName: body.animalName.trim(),
      animalId: typeof body.animalId === "string" ? body.animalId.trim() : "",
      applicantName: body.applicantName.trim(),
      phone: body.phone.trim(),
      homeDetails: body.homeDetails.trim(),
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const list = await Order.find().sort({ createdAt: -1, _id: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Could not load orders" });
  }
});

app.post("/api/orders", async (req, res) => {
  const body = req.body || {};

  if (
    isBlank(body.customerName) ||
    isBlank(body.phone) ||
    isBlank(body.address) ||
    !Array.isArray(body.items) ||
    body.items.length === 0
  ) {
    return res.status(400).json({ error: "Customer name, phone, address and at least one item are required" });
  }

  let total = 0;
  const cleanItems = body.items.map((item) => {
    const price = Number(item.price) || 0;
    const qty = Number(item.qty) || 1;
    total += price * qty;
    return {
      itemId: String(item.itemId || item.id || ""),
      name: String(item.name || ""),
      price: price,
      qty: qty,
    };
  });

  try {
    const created = await Order.create({
      customerName: body.customerName.trim(),
      phone: body.phone.trim(),
      address: body.address.trim(),
      items: cleanItems,
      total: total,
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/reviews", async (req, res) => {
  try {
    const list = await Review.find().sort({ _id: 1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Could not load reviews" });
  }
});

app.post("/api/reviews", async (req, res) => {
  const body = req.body || {};
  if (isBlank(body.name) || isBlank(body.text)) {
    return res.status(400).json({ error: "Reviewer name and text are required" });
  }

  try {
    const created = await Review.create({
      name: body.name.trim(),
      meta: !isBlank(body.meta) ? body.meta.trim() : "Customer",
      rating: Number(body.rating) || 5,
      dateLabel: !isBlank(body.dateLabel) ? body.dateLabel.trim() : "Just now",
      text: body.text.trim(),
      avatar: !isBlank(body.avatar) ? body.avatar.trim() : "images/avatar-1.jpg",
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/vets", async (req, res) => {
  try {
    const list = await Vet.find().sort({ _id: 1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Could not load vets" });
  }
});

app.use("/api", (req, res) => {
  res.status(404).json({ error: "API route not found" });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
  res.status(500).json({ error: "Server error" });
});

mongoose
  .connect(MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log("Server running on port " + PORT));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
