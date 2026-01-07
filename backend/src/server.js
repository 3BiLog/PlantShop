// src/server.js – FILE HOÀN HẢO, COPY NGUYÊN XI VÀO ĐÈ LÊN
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import categoryRoutes from "./routes/categoryRoutes.js";

// CẤU HÌNH ĐƯỜNG DẪN
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// LOAD ENV TRƯỚC TIÊN
dotenv.config();

import pool from "./config/db.js";
import productRoutes from "./routes/productRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import { seedAll } from "./utils/seed.js";

const app = express();
const PORT = process.env.PORT || 5000;

// ============ MIDDLEWARE – THỨ TỰ SIÊU QUAN TRỌNG ============
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(cookieParser()); // ĐỌC COOKIE ĐÚNG CHỖ

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Phục vụ file tĩnh (nếu bạn lưu local)
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

import cartRoutes from "./routes/cartRoutes.js";
app.use("/api/cart", cartRoutes);
app.use("/api/profile", profileRoutes);
// KHÔNG DÙNG upload.array() toàn cục → sẽ crash!
// → Chỉ dùng trong route POST sản phẩm thôi!

// Health check
app.get("/", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({
      message: "PlantShop API + MySQL + Cloudinary đang chạy MAX NGON!",
      time: new Date().toLocaleString("vi-VN"),
    });
  } catch (err) {
    res.status(500).json({ message: "DB lỗi rồi bro!", error: err.message });
  }
});

// Routes
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/categories", categoryRoutes);

// Seed dữ liệu
if (process.env.SEED_ON_START === "true") {
  seedAll()
    .then(() => console.log("Seed hoàn tất!"))
    .catch(console.error);
}

// Khởi động server
app.listen(PORT, () => {
  console.log(`Server đang chạy mượt mà tại http://localhost:${PORT}`);
  console.log(`Mở http://localhost:${PORT} để thấy thông báo đẹp lung linh!`);
});
