// src/routes/cartRoutes.js - KHÔNG THAY ĐỔI
import express from "express";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../controllers/cartController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", requireAuth, getCart);
router.post("/", requireAuth, addToCart);
router.put("/:id", requireAuth, updateCartItem);
router.delete("/:id", requireAuth, removeCartItem);
router.delete("/", requireAuth, clearCart);

export default router;