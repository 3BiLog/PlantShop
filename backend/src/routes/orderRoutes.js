import express from "express";
import { placeOrder, listMyOrders } from "../controllers/orderController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();
router.post("/", requireAuth, placeOrder);
router.get("/mine", requireAuth, listMyOrders);

export default router;

