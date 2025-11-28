import express from "express";
import upload from "../middleware/upload.js";
import { getFeaturedProducts } from "../controllers/productController.js";

import {
  getProducts,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
  seedProducts,
} from "../controllers/productController.js";

const router = express.Router();

// Seed initial products
router.get("/seed", seedProducts);

// ✅ Route cụ thể phải đặt TRƯỚC route /:id
router.get("/featured", getFeaturedProducts);

// CRUD
router.get("/", getProducts);
router.get("/:id", getProductById); // ← Route này phải ở sau /featured

// Thêm sản phẩm với upload local
router.post("/", upload.array("images", 10), addProduct);

// Cập nhật sản phẩm với upload local
router.put("/:id", upload.array("images", 10), updateProduct);

router.delete("/:id", deleteProduct);

export default router;
