
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

// CREATE CUSTOMER ORDER
export const createOrder = async (req, res) => {
  const reservedItems = [];

  try {
    const { customer, items, paymentMethod } = req.body;

    // Validate customer information
    if (
      !customer ||
      typeof customer.name !== "string" ||
      typeof customer.phone !== "string" ||
      typeof customer.address !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid customer information is required."
      });
    }

    const name = customer.name.trim();
    const phone = customer.phone.trim();
    const address = customer.address.trim();

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Customer name must contain 2–100 characters."
      });
    }

    if (!/^[+0-9\s()-]{7,20}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid phone number."
      });
    }

    if (address.length < 5 || address.length > 300) {
      return res.status(400).json({
        success: false,
        message: "Delivery address must contain 5–300 characters."
      });
    }

    // Validate payment method
    if (
      paymentMethod &&
      paymentMethod !== "cash_on_delivery"
    ) {
      return res.status(400).json({
        success: false,
        message: "Unsupported payment method."
      });
    }

    // Validate order items
    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Your cart must contain 1–50 products."
      });
    }

    // Combine duplicate products
    const quantities = new Map();

    for (const item of items) {
      const productId = item.productId || item._id;
      const quantity = Number(item.quantity);

      if (
        typeof productId !== "string" ||
        !mongoose.Types.ObjectId.isValid(productId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID."
        });
      }

      if (
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        quantity > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product quantity."
        });
      }

      quantities.set(
        productId,
        (quantities.get(productId) || 0) + quantity
      );
    }

    for (const quantity of quantities.values()) {
      if (quantity > 100) {
        return res.status(400).json({
          success: false,
          message: "Maximum quantity per product is 100."
        });
      }
    }

    const productIds = [...quantities.keys()];

    // Retrieve real products and prices from MongoDB
    const products = await Product.find({
      _id: { $in: productIds }
    });

    if (products.length !== productIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more products could not be found."
      });
    }

    // Check available stock before reserving it
    for (const product of products) {
      const quantity = quantities.get(
        product._id.toString()
      );

      if (product.stock < quantity) {
        return res.status(409).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}.`
        });
      }
    }

    const orderItems = [];
    let totalAmount = 0;

    // Reserve stock atomically
    for (const product of products) {
      const quantity = quantities.get(
        product._id.toString()
      );

      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: product._id,
          stock: { $gte: quantity }
        },
        {
          $inc: { stock: -quantity }
        },
        {
          new: true
        }
      );

      if (!updatedProduct) {
        throw new Error(
          `STOCK_CHANGED:${product.name}`
        );
      }

      reservedItems.push({
        productId: product._id,
        quantity
      });

      const itemTotal = product.price * quantity;

      totalAmount += itemTotal;

      orderItems.push({
        product: product._id,
        productName: product.name,
        image: product.image,
        price: product.price,
        quantity
      });
    }

    // Save order
    const order = await Order.create({
      customer: {
        name,
        phone,
        address
      },
      items: orderItems,
      totalAmount,
      currency: "RWF",
      paymentMethod: "cash_on_delivery"
    });

    res.status(201).json({
      success: true,
      message: "Your order has been placed successfully.",
      order
    });

  } catch (error) {
    // Restore stock if order creation fails
    if (reservedItems.length > 0) {
      try {
        await Promise.all(
          reservedItems.map((item) =>
            Product.updateOne(
              { _id: item.productId },
              { $inc: { stock: item.quantity } }
            )
          )
        );
      } catch (rollbackError) {
        console.error(
          "CRITICAL: Stock restoration failed:",
          rollbackError
        );
      }
    }

    console.error("Order creation error:", error);

    if (error.message.startsWith("STOCK_CHANGED:")) {
      return res.status(409).json({
        success: false,
        message: "Product stock changed. Please refresh your cart."
      });
    }

    res.status(500).json({
      success: false,
      message: "Unable to place your order. Please try again."
    });
  }
};

// GET ALL ORDERS
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve orders."
    });
  }
};

// GET ONE ORDER
export const getOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve order."
    });
  }
};
