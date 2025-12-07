// backend/controllers/orderController.js
import pool from "../config/db.js"; // MySQL pool – KHÔNG CÒN MONGODB!!!

// ĐẶT ĐƠN HÀNG
export const placeOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { items, shippingAddress, paymentMethod = "COD" } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Giỏ hàng trống!" });
    }

    // Tính tổng tiền
    const totalPrice = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // Bắt đầu transaction để đảm bảo an toàn dữ liệu
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Tạo đơn hàng
      const [orderResult] = await connection.query(
        `INSERT INTO orders 
         (user_id, total_price, status, shipping_address, phone, customer_name, payment_method) 
         VALUES (?, ?, 'pending', ?, ?, ?, ?)`,
        [
          userId,
          totalPrice,
          shippingAddress.address || "",
          shippingAddress.phone || "",
          shippingAddress.fullName || "Khách lẻ",
          paymentMethod,
        ]
      );

      const orderId = orderResult.insertId;

      // 2. Thêm chi tiết đơn hàng
      const orderItemsValues = items.map((item) => [
        orderId,
        item.productId,
        item.quantity,
        item.price,
      ]);

      await connection.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?`,
        [orderItemsValues]
      );

      // 3. Cập nhật lại số lượng tồn kho (tùy chọn – ông có thể bỏ nếu không muốn)
      for (const item of items) {
        await connection.query(
          `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`,
          [item.quantity, item.productId, item.quantity]
        );
      }

      await connection.commit();

      res.status(201).json({
        message: "Đặt hàng thành công!",
        orderId,
        totalPrice,
        status: "pending",
      });
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (err) {
    console.error("Lỗi đặt hàng:", err);
    res.status(500).json({ message: "Đặt hàng thất bại!" });
  }
};
export const getAllOrders = async (req, res) => {
  try {
    const [orders] = await pool.query(`
      SELECT o.*, u.name as user_name 
      FROM orders o 
      LEFT JOIN users u ON o.user_id = u.id 
      ORDER BY o.created_at DESC
    `);
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
};
// LẤY DANH SÁCH ĐƠN HÀNG CỦA USER
export const listMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const [orders] = await pool.query(
      `SELECT 
         o.id AS order_id,
         o.total_price,
         o.status,
         o.created_at,
         JSON_ARRAYAGG(
           JSON_OBJECT(
             'productId', p.id,
             'name', p.name,
             'price', oi.price,
             'quantity', oi.quantity,
             'image', JSON_UNQUOTE(JSON_EXTRACT(p.images, '$[0]'))
           )
         ) AS items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.user_id = ?
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [userId]
    );

    res.json(orders);
  } catch (err) {
    console.error("Lỗi lấy đơn hàng:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};
