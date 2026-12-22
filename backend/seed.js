
import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "./models/Product.js";

dotenv.config();

const products = [
  {
    name: "Wireless Headphones",
    description: "Premium wireless headphones with clear sound.",
    price: 45000,
    category: "Electronics",
    image: "sebastian-pociecha-7e2pe9wjL9M-unsplash.jpg",
    stock: 25
  },
  {
    name: "Smart Watch",
    description: "Modern smartwatch with fitness tracking.",
    price: 65000,
    category: "Electronics",
    image: "jens-kreuter-7e2pe9wjL9M-unsplash.jpg",
    stock: 20
  },
  {
    name: "Running Shoes",
    description: "Comfortable sports shoes for everyday activities.",
    price: 55000,
    category: "Fashion",
    image: "luis-gomes-7e2pe9wjL9M-unsplash.jpg",
    stock: 30
  },
  {
    name: "Modern Backpack",
    description: "Stylish backpack for school, travel and work.",
    price: 35000,
    category: "Accessories",
    image: "cyberpunk-7e2pe9wjL9M-unsplash.jpg",
    stock: 15
  }
];

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Product.deleteMany({});
    await Product.insertMany(products);

    console.log("NEXORA PRODUCTS SEEDED SUCCESSFULLY!");
    console.log(`${products.length} products added.`);

  } catch (error) {
    console.error("Seeding error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedProducts();
