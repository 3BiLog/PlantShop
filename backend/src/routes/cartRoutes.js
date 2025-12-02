import express from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import {
  addToCart,
  getCart,
  removeFromCart,
  updateCartItem,
} from "../controllers/cartController.js";

const router = express.Router();

router.get("/", requireAuth, getCart);
router.post("/", requireAuth, addToCart);
router.delete("/:cartItemId", requireAuth, removeFromCart);
router.put("/:cartItemId", requireAuth, updateCartItem);

export default router;


