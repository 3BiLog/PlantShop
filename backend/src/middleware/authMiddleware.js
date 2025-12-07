// backend/middleware/authMiddleware.js - COMPLETE VERSION

import jwt from "jsonwebtoken";
import pool from "../config/db.js";

// ✅ EXISTING: Basic auth middleware
export const requireAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Không có token xác thực" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");
    
    // Get user from database
    const [users] = await pool.query(
      "SELECT id, name, email, role FROM users WHERE id = ?",
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: "User không tồn tại" });
    }

    req.user = users[0];
    next();
  } catch (err) {
    console.error("❌ Auth error:", err);
    return res.status(401).json({ message: "Token không hợp lệ hoặc đã hết hạn" });
  }
};

// ✅ NEW: Admin-only middleware
export const requireAdmin = async (req, res, next) => {
  try {
    // Kiểm tra xem đã có user từ requireAuth chưa
    if (!req.user) {
      return res.status(401).json({ 
        message: "Vui lòng đăng nhập" 
      });
    }

    // Kiểm tra role admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        message: "Bạn không có quyền truy cập. Chỉ admin mới được phép.",
        requiredRole: "admin",
        currentRole: req.user.role
      });
    }

    next();
  } catch (err) {
    console.error("❌ Admin check error:", err);
    return res.status(500).json({ 
      message: "Lỗi kiểm tra quyền admin" 
    });
  }
};

// ✅ NEW: Combined auth + admin check
export const requireAdminAuth = [requireAuth, requireAdmin];