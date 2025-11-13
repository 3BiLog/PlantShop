import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import productRoutes from "./routes/productRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import { seedAll } from "./utils/seed.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect DB
await connectDB();

// Optional auto seed
if (process.env.SEED_ON_START === "true") {
  try {
    await seedAll();
  } catch (e) {
    console.error("Seed error:", e.message);
  }
}

// Middleware
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  credentials: true
}));
app.use(express.json());

// Health check
app.get("/", (_req, res) => {
  res.json({ message: "PlantShop API running" });
});

// Routes
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payment", paymentRoutes);

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
