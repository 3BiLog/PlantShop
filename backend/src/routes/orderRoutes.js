// src/routes/orderRoutes.js
import express from "express";
import {
  placeOrder,
  listMyOrders,
  getAllOrders,
} from "../controllers/orderController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", requireAuth, placeOrder);
router.get("/mine", requireAuth, listMyOrders);
router.get("/", requireAuth, getAllOrders); // THÊM DÒNG NÀY CHO ADMIN

export default router;
