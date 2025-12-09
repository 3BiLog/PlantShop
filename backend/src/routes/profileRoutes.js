// backend/routes/profileRoutes.js
import express from "express";
import { 
  updateProfile, 
  changePassword,
  getUserProfile 
} from "../controllers/profileController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

// Lấy thông tin profile
router.get("/", requireAuth, getUserProfile);

// Cập nhật thông tin cá nhân
router.put("/", requireAuth, updateProfile);

// Đổi mật khẩu
router.put("/password", requireAuth, changePassword);

export default router;