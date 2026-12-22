
import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "./models/Product.js";

dotenv.config();

const imageUpdates = [
  {
    name: "Wireless Headphones",
    image: "/images/sebastian-banasiewcz-oXXc-s5nNy8-unsplash.jpg"
  },
  {
    name: "Smart Watch",
    image: "/images/jens-kreuter-PKnn-nXCNhs-unsplash.jpg"
  },
  {
    name: "Laptop Backpack",
    image: "/images/cyberbackpack-com-B_BVXEQsGog-unsplash.jpg"
  },
  {
    name: "Mechanical Keyboard",
    image: "/images/bruce-2BmIqyTdW-I-unsplash.jpg"
  }
];

async function updateProductImages() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    for (const item of imageUpdates) {
      const result = await Product.updateOne(
        { name: item.name },
        { $set: { image: item.image } }
      );

      if (result.matchedCount === 0) {
        console.log(`NOT FOUND: ${item.name}`);
      } else {
        console.log(`UPDATED: ${item.name}`);
      }
    }

    console.log("\nUpdated product records:");

    const products = await Product.find(
      {},
      "name image price stock"
    );

    console.table(products.map(product => ({
      name: product.name,
      image: product.image,
      price: product.price,
      stock: product.stock
    })));

  } catch (error) {
    console.error("ERROR:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

updateProductImages();
