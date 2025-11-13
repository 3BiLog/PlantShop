import express from "express";
import {
  getProducts,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
  seedProducts
} from "../controllers/productController.js";

const router = express.Router();

// Seed initial products
router.get("/seed", seedProducts);

// CRUD
router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", addProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;
