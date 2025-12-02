// src/server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/db.js"; // ← MySQL pool
import productRoutes from "./routes/productRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import { seedAll } from "./utils/seed.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// HEALTH CHECK – SẼ HIỆN RA DÒNG MESSAGE ĐẸP LUÔN!
app.get("/", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({
      message: "PlantShop API + MySQL đang chạy ngon lành!",
      mysql: "Connected!",
      status: "OK",
      time: new Date().toLocaleString("vi-VN"),
    });
  } catch (err) {
    res.status(500).json({
      message: "MySQL lỗi rồi ông ei!",
      error: err.message,
    });
  }
});

// Routes
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/cart", cartRoutes);

// Seed dữ liệu (nếu bật trong .env)
if (process.env.SEED_ON_START === "true") {
  seedAll()
    .then(() => console.log("Dữ liệu mẫu đã được thêm thành công!"))
    .catch((err) => console.error("Lỗi seed:", err.message));
}

// Khởi động server
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
  console.log(
    `Mở http://localhost:${PORT} để thấy message đẹp lung linh ngay!`
  );
});
