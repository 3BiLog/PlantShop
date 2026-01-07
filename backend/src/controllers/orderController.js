import pool from "../config/db.js";

// ... existing functions ...

// ✅ FIX: Cập nhật trạng thái đơn hàng với admin check
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // 1. ✅ CHECK ADMIN PERMISSION
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Bạn không có quyền cập nhật đơn hàng",
      });
    }

    // 2. ✅ VALIDATE STATUS
    const validStatuses = [
      "pending",
      "confirmed",
      "shipping",
      "completed",
      "canceled",
    ];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Trạng thái không hợp lệ",
        validStatuses: validStatuses,
      });
    }

    // 3. ✅ CHECK ORDER EXISTS
    const [existingOrder] = await pool.query(
      "SELECT * FROM orders WHERE id = ?",
      [id]
    );

    if (existingOrder.length === 0) {
      return res.status(404).json({
        message: "Không tìm thấy đơn hàng",
      });
    }

    // 4. ✅ UPDATE STATUS
    const [result] = await pool.query(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(500).json({
        message: "Cập nhật thất bại",
      });
    }

    // 5. ✅ GET UPDATED ORDER WITH DETAILS
    const [orders] = await pool.query(
      `SELECT 
        o.*,
        u.name as user_name,
        u.email as user_email
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      WHERE o.id = ?`,
      [id]
    );

    // 6. ✅ LOG ACTIVITY (Optional)
    console.log(
      `✅ Order #${id} updated: ${existingOrder[0].status} → ${status} by admin ${req.user.id}`
    );

    res.json({
      success: true,
      message: "Cập nhật trạng thái thành công",
      order: orders[0],
    });
  } catch (err) {
    console.error("❌ Lỗi cập nhật trạng thái:", err);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi cập nhật",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

// ✅ FIX: Get all orders with better error handling
export const getAllOrders = async (req, res) => {
  try {
    const [orders] = await pool.query(`
      SELECT 
        o.*,
        JSON_ARRAYAGG(
          JSON_OBJECT(
            'productId', p.id,
            'name', p.name,
            'price', oi.price,
            'quantity', oi.quantity,
            'image',
              CASE
                WHEN p.images IS NOT NULL
                THEN JSON_EXTRACT(p.images, '$[0]')
                ELSE NULL
              END
          )
        ) AS items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `);

    return res.json({
      success: true,
      orders,
    });
  } catch (err) {
    console.error("❌ Lỗi getAllOrders:", err);
    res.status(500).json({ success: false });
  }
};

// ✅ FIX: Get order details with items
export const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const [orderDetails] = await pool.query(
      `SELECT * FROM orders WHERE id = ?`,
      [id]
    );

    if (orderDetails.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    const [items] = await pool.query(
      `SELECT 
         oi.product_id,
         oi.quantity,
         oi.price,
         p.name,
         p.images
       FROM order_items oi
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [id]
    );

    // ✅ CHỖ QUAN TRỌNG NHẤT
    const itemsWithImages = items.map((item) => {
      let firstImage = null;

      if (item.images) {
        try {
          const imgs = JSON.parse(item.images); // nếu là JSON array
          if (Array.isArray(imgs) && imgs.length > 0) firstImage = imgs[0];
        } catch {
          // nếu không phải JSON (ví dụ "/uploads/1.png") → dùng luôn
          firstImage = item.images;
        }
      }

      return {
        productId: item.product_id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        image: firstImage,
      };
    });

    // ✅ NHỚ return
    return res.json({
      success: true,
      order: {
        ...orderDetails[0],
        items: itemsWithImages,
      },
    });
  } catch (err) {
    console.error("❌ Lỗi lấy chi tiết đơn hàng:", err);
    return res.status(500).json({
      success: false,
      message: "Lỗi server",
    });
  }
};

export const placeOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { items, paymentMethod = "COD" } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Giỏ hàng trống!" });
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1️⃣ LẤY THÔNG TIN KHÁCH HÀNG TỪ PROFILE
      const [users] = await connection.query(
        `SELECT name, phone, address, city 
         FROM users 
         WHERE id = ?`,
        [userId]
      );

      if (users.length === 0) {
        throw new Error("Không tìm thấy người dùng");
      }

      const user = users[0];

      if (!user.address || !user.city) {
        return res.status(400).json({
          success: false,
          message: "Vui lòng cập nhật địa chỉ trước khi đặt hàng",
        });
      }

      const shippingAddress = `${user.address}, ${user.city}`;

      // 2️⃣ TÍNH TỔNG TIỀN
      const totalPrice = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      // 3️⃣ TẠO ĐƠN HÀNG
      const [orderResult] = await connection.query(
        `INSERT INTO orders 
         (user_id, total_price, status, shipping_address, phone, customer_name, payment_method) 
         VALUES (?, ?, 'pending', ?, ?, ?, ?)`,
        [
          userId,
          totalPrice,
          shippingAddress,
          user.phone || "",
          user.name || "Khách hàng",
          paymentMethod,
        ]
      );

      const orderId = orderResult.insertId;

      // 4️⃣ LƯU ORDER ITEMS
      const orderItemsValues = items.map((item) => [
        orderId,
        item.productId,
        item.quantity,
        item.price,
      ]);

      await connection.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price) 
         VALUES ?`,
        [orderItemsValues]
      );

      // 5️⃣ TRỪ KHO
      for (const item of items) {
        const [result] = await connection.query(
          `UPDATE products 
           SET stock = stock - ? 
           WHERE id = ? AND stock >= ?`,
          [item.quantity, item.productId, item.quantity]
        );

        if (result.affectedRows === 0) {
          throw new Error("Sản phẩm không đủ số lượng");
        }
      }

      await connection.commit();

      res.status(201).json({
        success: true,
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
    console.error("❌ Lỗi đặt hàng:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Đặt hàng thất bại!",
    });
  }
};

// ✅ EXISTING: List my orders (giữ nguyên)
export const listMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const [orders] = await pool.query(
      `SELECT 
         o.id AS order_id,
         o.total_price,
         o.status,
         o.created_at,
         o.payment_method,
         o.payment_status,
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

    res.json({
      success: true,
      count: orders.length,
      orders: orders,
    });
  } catch (err) {
    console.error("❌ Lỗi lấy đơn hàng:", err);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
    });
  }
};
