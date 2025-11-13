import express from "express";
import { createPayment } from "../controllers/paymentController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();
router.post("/", requireAuth, createPayment);

export default router;

