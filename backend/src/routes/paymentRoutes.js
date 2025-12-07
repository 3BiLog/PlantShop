
// backend/src/routes/paymentRoutes.js
import express from "express";
import {
  createVNPayPayment,
  handleVNPayReturn,
  handleVNPayIPN,
  checkPaymentStatus,
} from "../controllers/paymentController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

// Tạo link thanh toán VNPay (cần auth)
router.post("/vnpay/create", requireAuth, createVNPayPayment);

// Return URL từ VNPay (KHÔNG CẦN AUTH - VNPay redirect về)
router.get("/vnpay/return", handleVNPayReturn);

// IPN (callback) từ VNPay (KHÔNG CẦN AUTH - VNPay gọi tự động)
router.get("/vnpay/ipn", handleVNPayIPN);

// Kiểm tra trạng thái thanh toán
router.get("/status/:orderId", requireAuth, checkPaymentStatus);

// Route cũ để tương thích
router.post("/", requireAuth, createVNPayPayment);

export default router;