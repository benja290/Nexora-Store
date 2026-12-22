
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Resolve the backend directory reliably
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve product images from backend/public
app.use(express.static(path.join(__dirname, "public")));

connectDB();

// API home
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Nexora Store API",
    status: "RUNNING",
    version: "1.0.0"
  });
});

// API routes
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found"
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error"
  });
});

// Start server
app.listen(PORT, () => {
  console.log("\n================================");
  console.log("       NEXORA STORE BACKEND");
  console.log("================================");
  console.log(`Server:   http://localhost:${PORT}`);
  console.log(`Products: http://localhost:${PORT}/api/products`);
  console.log(`Orders:   http://localhost:${PORT}/api/orders`);
  console.log(`Images:   http://localhost:${PORT}/images/`);
  console.log("Status:   RUNNING");
  console.log("================================\n");
});
