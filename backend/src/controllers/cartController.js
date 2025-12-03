// src/controllers/cartController.js
import pool from "../config/db.js";

// Lấy giỏ hàng của user
export const getCart = async (req, res) => {
  const userId = req.user.id;
  try {
    const [rows] = await pool.query(
      `SELECT c.id AS cart_id, c.product_id, c.quantity, 
              p.name, p.price, p.images, p.category_id
       FROM cart_items c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Lỗi getCart:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// Thêm sản phẩm vào giỏ hàng
export const addToCart = async (req, res) => {
  const userId = req.user.id;
  const { product_id, quantity } = req.body;

  if (!product_id || !quantity)
    return res
      .status(400)
      .json({ message: "product_id và quantity là bắt buộc" });

  try {
    // Kiểm tra sản phẩm đã có trong cart chưa
    const [existing] = await pool.query(
      "SELECT * FROM cart_items WHERE user_id=? AND product_id=?",
      [userId, product_id]
    );

    if (existing.length > 0) {
      // Update quantity
      const newQuantity = existing[0].quantity + quantity;
      await pool.query("UPDATE cart_items SET quantity=? WHERE id=?", [
        newQuantity,
        existing[0].id,
      ]);
      return res.json({ message: "Cập nhật giỏ hàng thành công" });
    } else {
      // Insert mới
      await pool.query(
        "INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)",
        [userId, product_id, quantity]
      );
      return res.status(201).json({ message: "Thêm vào giỏ hàng thành công" });
    }
  } catch (err) {
    console.error("Lỗi addToCart:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// Cập nhật số lượng 1 sản phẩm
export const updateCartItem = async (req, res) => {
  const userId = req.user.id;
  const cartId = req.params.id;
  const { quantity } = req.body;

  if (quantity === undefined)
    return res.status(400).json({ message: "quantity là bắt buộc" });

  try {
    const [result] = await pool.query(
      "UPDATE cart_items SET quantity=? WHERE id=? AND user_id=?",
      [quantity, cartId, userId]
    );
    if (result.affectedRows === 0)
      return res
        .status(404)
        .json({ message: "Không tìm thấy sản phẩm trong giỏ" });

    res.json({ message: "Cập nhật thành công" });
  } catch (err) {
    console.error("Lỗi updateCartItem:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// Xóa 1 sản phẩm khỏi giỏ hàng
export const removeCartItem = async (req, res) => {
  const userId = req.user.id;
  const cartId = req.params.id;

  try {
    const [result] = await pool.query(
      "DELETE FROM cart_items WHERE id=? AND user_id=?",
      [cartId, userId]
    );
    if (result.affectedRows === 0)
      return res
        .status(404)
        .json({ message: "Không tìm thấy sản phẩm trong giỏ" });

    res.json({ message: "Xóa sản phẩm thành công" });
  } catch (err) {
    console.error("Lỗi removeCartItem:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// Xóa toàn bộ giỏ hàng
export const clearCart = async (req, res) => {
  const userId = req.user.id;
  try {
    await pool.query("DELETE FROM cart_items WHERE user_id=?", [userId]);
    res.json({ message: "Xóa toàn bộ giỏ hàng thành công" });
  } catch (err) {
    console.error("Lỗi clearCart:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};
