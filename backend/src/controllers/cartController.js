import pool from "../config/db.js";

// Thêm hoặc tăng số lượng 1 sản phẩm trong giỏ
export const addToCart = async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "Thiếu productId" });
    }

    const qty = Number(quantity) || 1;

    // Kiểm tra sản phẩm tồn tại
    const [products] = await pool.query(
      "SELECT id FROM products WHERE id = ?",
      [productId]
    );
    if (products.length === 0) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    }

    // Nếu đã có trong cart thì cộng dồn, không thì tạo mới
    const [rows] = await pool.query(
      "SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ?",
      [userId, productId]
    );

    if (rows.length > 0) {
      const currentQty = rows[0].quantity;
      await pool.query(
        "UPDATE cart SET quantity = ? WHERE id = ?",
        [currentQty + qty, rows[0].id]
      );
    } else {
      await pool.query(
        "INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)",
        [userId, productId, qty]
      );
    }

    res.status(200).json({ message: "Đã thêm vào giỏ hàng" });
  } catch (err) {
    console.error("Lỗi addToCart:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// Lấy giỏ hàng hiện tại
export const getCart = async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const [rows] = await pool.query(
      `SELECT c.id, c.product_id, c.quantity, 
              p.name, p.price, p.image, p.stock 
       FROM cart c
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

// Xóa 1 item khỏi giỏ
export const removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const { cartItemId } = req.params;

    await pool.query("DELETE FROM cart WHERE id = ? AND user_id = ?", [
      cartItemId,
      userId,
    ]);
    res.json({ message: "Đã xoá khỏi giỏ hàng" });
  } catch (err) {
    console.error("Lỗi removeFromCart:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// Cập nhật số lượng 1 item
export const updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const { cartItemId } = req.params;
    const { quantity } = req.body;

    const qty = Number(quantity);
    if (!cartItemId || isNaN(qty)) {
      return res
        .status(400)
        .json({ message: "Thiếu cartItemId hoặc quantity không hợp lệ" });
    }

    if (qty <= 0) {
      await pool.query("DELETE FROM cart WHERE id = ? AND user_id = ?", [
        cartItemId,
        userId,
      ]);
      return res.json({ message: "Đã xoá sản phẩm khỏi giỏ hàng" });
    }

    const [result] = await pool.query(
      "UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?",
      [qty, cartItemId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Không tìm thấy item trong giỏ" });
    }

    res.json({ message: "Đã cập nhật giỏ hàng" });
  } catch (err) {
    console.error("Lỗi updateCartItem:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};


