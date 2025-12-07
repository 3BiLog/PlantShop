// backend/routes/orderRoutes.js - FIXED VERSION
import express from "express";
import {
  placeOrder,
  listMyOrders,
  getAllOrders,
  updateOrderStatus,
  getOrderDetails,
} from "../controllers/orderController.js";
import { requireAuth, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ PUBLIC ROUTES (with auth)
router.post("/", requireAuth, placeOrder); // Đặt hàng
router.get("/mine", requireAuth, listMyOrders); // Xem đơn hàng của mình

// ✅ ADMIN ROUTES (auth + admin check)
router.get("/", requireAuth, requireAdmin, getAllOrders); // Xem tất cả đơn hàng
router.put("/:id", requireAuth, requireAdmin, updateOrderStatus); // Cập nhật trạng thái
router.get("/:id", requireAuth, getOrderDetails); // Chi tiết đơn (admin hoặc chủ đơn)

export default router;