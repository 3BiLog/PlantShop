// backend/controllers/authController.js (hoặc .ts)
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../config/db.js"; // kết nối MySQL

const JWT_SECRET = process.env.JWT_SECRET || "plantshop_super_secret_2025";

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  // Validate
  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "Vui lòng điền đầy đủ tên, email, mật khẩu" });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: "Mật khẩu phải ít nhất 6 ký tự" });
  }

  try {
    // Kiểm tra email đã tồn tại chưa
    const [existingUser] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );
    if (existingUser.length > 0) {
      return res.status(400).json({ message: "Email đã được sử dụng" });
    }

    // Hash mật khẩu
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Tạo user mới - is_admin = 0 (người dùng thường)
    const [result] = await db.query(
      `INSERT INTO users (name, email, password, is_admin) VALUES (?, ?, ?, ?)`,
      [name, email, hashedPassword, 0]
    );

    const userId = result.insertId;

    // Tạo token
    const token = jwt.sign(
      { id: userId, name, email, isAdmin: false },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Trả về user + token
    res.status(201).json({
      message: "Đăng ký thành công!",
      token,
      user: {
        id: userId,
        name,
        email,
        isAdmin: false,
      },
    });
  } catch (err) {
    console.error("Lỗi đăng ký:", err);
    res.status(500).json({ message: "Lỗi server, vui lòng thử lại sau" });
  }
};
// Tạo tài khoản admin mặc định nếu chưa có (chạy 1 lần duy nhất)
export const seedAdmin = async (req, res) => {
  const adminEmail = "admin@plantshop.com";
  const adminPassword = "admin123"; // Đổi sau khi đăng nhập lần đầu nhé!
  const adminName = "Administrator";

  try {
    // Kiểm tra xem admin đã tồn tại chưa
    const [existing] = await db.query("SELECT * FROM users WHERE email = ?", [
      adminEmail,
    ]);

    if (existing.length > 0) {
      return res.status(200).json({
        message: "Admin account already exists",
        user: {
          email: existing[0].email,
          name: existing[0].name,
          isAdmin: existing[0].is_admin === 1,
        },
      });
    }

    // Tạo admin mới
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    const [result] = await db.query(
      `INSERT INTO users (name, email, password, is_admin) VALUES (?, ?, ?, ?)`,
      [adminName, adminEmail, hashedPassword, 1]
    );

    res.status(201).json({
      message: "Admin account created successfully!",
      login: {
        email: adminEmail,
        password: adminPassword,
      },
      warning: "Please change the password immediately after first login!",
    });
  } catch (err) {
    console.error("Seed admin error:", err);
    res.status(500).json({ message: "Failed to create admin account" });
  }
};
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Vui lòng nhập email và mật khẩu" });
  }

  try {
    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    const user = users[0];

    if (!user) {
      return res
        .status(400)
        .json({ message: "Email hoặc mật khẩu không đúng" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Email hoặc mật khẩu không đúng" });
    }

    const token = jwt.sign(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        isAdmin: user.is_admin === 1,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Đăng nhập thành công!",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.is_admin === 1 ? "admin" : "user",
      },
    });
  } catch (err) {
    console.error("Lỗi đăng nhập:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};
