// src/middleware/authMiddleware.js
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "plantshop_super_secret_2025";

export const requireAuth = (req, res, next) => {
  let token = null;

  // Đọc header Authorization
  const authHeader = req.get("Authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    token = authHeader.substring(7);
  }

  if (!token) {
    return res.status(401).json({ message: "Không có token" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // QUAN TRỌNG: DÙNG ĐÚNG KEY "isAdmin" (A hoa) NHƯ LÚC TẠO TOKEN
    req.user = {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
      isAdmin: decoded.isAdmin, // phải là isAdmin, không phải is_admin
    };

    console.log("Auth OK → User:", req.user); // debug 1 lần cho chắc
    next();
  } catch (err) {
    console.log("Token lỗi:", err.message);
    return res.status(401).json({ message: "Token không hợp lệ hoặc hết hạn" });
  }
};
