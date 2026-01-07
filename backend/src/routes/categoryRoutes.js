import express from "express";
import pool from "../config/db.js";

const router = express.Router();

/**
 * GET /api/categories
 * Lấy danh sách danh mục
 */
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name FROM categories ORDER BY name"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy danh mục" });
  }
});

/**
 * POST /api/categories
 * Thêm danh mục mới
 * body: { name }
 */
router.post("/", async (req, res) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ message: "Tên danh mục không hợp lệ" });
  }

  try {
    // (tuỳ chọn) check trùng tên
    const [exists] = await pool.query(
      "SELECT id FROM categories WHERE name = ?",
      [name.trim()]
    );

    if (exists.length > 0) {
      return res.status(409).json({ message: "Danh mục đã tồn tại" });
    }

    const [result] = await pool.query(
      "INSERT INTO categories (name) VALUES (?)",
      [name.trim()]
    );

    res.status(201).json({
      id: result.insertId,
      name: name.trim(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi thêm danh mục" });
  }
});

/**
 * DELETE /api/categories/:id
 * Xóa danh mục
 */
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    // (khuyến nghị) check danh mục đang được dùng
    const [used] = await pool.query(
      "SELECT id FROM products WHERE category_id = ? LIMIT 1",
      [id]
    );

    if (used.length > 0) {
      return res
        .status(400)
        .json({ message: "Danh mục đang có sản phẩm, không thể xóa" });
    }

    await pool.query("DELETE FROM categories WHERE id = ?", [id]);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi xóa danh mục" });
  }
});

export default router;
