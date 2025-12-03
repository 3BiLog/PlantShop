// src/config/db.js
import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: "127.0.0.1",
  port: 3307, // ← DÒNG QUAN TRỌNG NHẤT – THÊM VÀO!!!
  user: "root",
  password: "123456", // Laragon mặc định root không có mật khẩu
  database: "plantshop", // tên DB ông vừa tạo trong Laragon
});

console.log("Đang kết nối MySQL tại 127.0.0.1:3307 (Laragon) ...");

export default pool;
