// backend/controllers/productController.js
import pool from "../config/db.js"; // MySQL pool – KHÔNG CÒN MONGODB NỮA!!!

// LẤY TẤT CẢ SẢN PHẨM
export const getProducts = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      ORDER BY p.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error("Lỗi getProducts:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// LẤY 1 SẢN PHẨM THEO ID
export const getProductById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Lỗi getProductById:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// THÊM SẢN PHẨM MỚI (Admin)
export const addProduct = async (req, res) => {
  console.log("=== Add Product called ===");
  console.log("Body nhận được:", req.body);

  try {
    const {
      name,
      price,
      // FE có thể gửi category_id (số) hoặc category (tên danh mục)
      category_id,
      category,
      description,
      image,
      stock = 10,
      featured = 0,
    } = req.body;

    if (!name || !price || !image) {
      return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });
    }

    // Nếu FE chỉ gửi tên category, tự map sang category_id
    let finalCategoryId = category_id || null;
    if (!finalCategoryId && category) {
      const catName = String(category).trim();
      if (catName) {
        // Tìm xem đã có category này chưa
        const [existing] = await pool.query(
          "SELECT id FROM categories WHERE name = ?",
          [catName]
        );
        if (existing.length > 0) {
          finalCategoryId = existing[0].id;
        } else {
          const [insertCat] = await pool.query(
            "INSERT INTO categories (name) VALUES (?)",
            [catName]
          );
          finalCategoryId = insertCat.insertId;
        }
      }
    }

    const [result] = await pool.query(
      `INSERT INTO products 
       (name, price, category_id, description, image, stock, featured, in_stock) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        name,
        price,
        finalCategoryId,
        description || "",
        image,
        stock,
        featured ? 1 : 0,
      ]
    );

    const [newProduct] = await pool.query(
      "SELECT * FROM products WHERE id = ?",
      [result.insertId]
    );

    console.log("Sản phẩm đã thêm thành công:", newProduct[0]);
    res.status(201).json(newProduct[0]);
  } catch (err) {
    console.error("Lỗi addProduct:", err);
    res.status(500).json({ message: err.message || "Lỗi server" });
  }
};

// LẤY DANH SÁCH TÊN DANH MỤC (phục vụ Dashboard)
export const getCategoryNames = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT DISTINCT name FROM categories ORDER BY name ASC"
    );
    res.json(rows.map((r) => r.name).filter(Boolean));
  } catch (err) {
    console.error("Lỗi getCategoryNames:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// CẬP NHẬT SẢN PHẨM
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, category_id, description, image, stock, featured } =
      req.body;

    const [result] = await pool.query(
      `UPDATE products SET 
       name = ?, price = ?, category_id = ?, description = ?, image = ?, stock = ?, featured = ?
       WHERE id = ?`,
      [
        name,
        price,
        category_id || null,
        description || "",
        image,
        stock,
        featured ? 1 : 0,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    const [updated] = await pool.query("SELECT * FROM products WHERE id = ?", [
      id,
    ]);
    res.json(updated[0]);
  } catch (err) {
    console.error("Lỗi updateProduct:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// XÓA SẢN PHẨM
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query("DELETE FROM products WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    res.json({ message: "Đã xóa sản phẩm thành công!" });
  } catch (err) {
    console.error("Lỗi deleteProduct:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// SEED SẢN PHẨM MẪU
export const seedProducts = async (req, res) => {
  try {
    const [count] = await pool.query("SELECT COUNT(*) as total FROM products");
    if (count[0].total > 0) {
      return res.json({
        message: "Đã có dữ liệu rồi ông ei!",
        count: count[0].total,
      });
    }

    const sampleProducts = [
      [
        "Monstera Deliciosa",
        250000,
        1,
        "Cây lá xẻ đẹp, hợp phòng khách",
        "https://images.unsplash.com/photo-1614597347036-221ab3b0fb70?w=1200",
        20,
        1,
      ],
      [
        "Snake Plant",
        180000,
        1,
        "Cây lưỡi hổ lọc không khí cực tốt",
        "https://images.unsplash.com/photo-1592394704612-08f2e9d8a7f5?w=1200",
        35,
        1,
      ],
      [
        "Peace Lily",
        220000,
        4,
        "Hoa loa kèn trắng thanh lịch",
        "https://images.unsplash.com/photo-1598899134739-24b8e0c6f2c2?w=1200",
        15,
        1,
      ],
      [
        "Cây Kim Tiền",
        280000,
        1,
        "Mang lại tài lộc",
        "https://images.unsplash.com/photo-1593482712818-9d2d9e2f8b5a?w=1200",
        18,
        1,
      ],
      [
        "Sen Đá",
        45000,
        3,
        "Dễ thương, dễ sống",
        "https://images.unsplash.com/photo-1614597396930-cd6760b99f7c?w=1200",
        50,
        0,
      ],
    ];

    await pool.query(
      `
      INSERT INTO products (name, price, category_id, description, image, stock, featured) 
      VALUES ?
    `,
      [sampleProducts]
    );

    res.json({
      message: "Seed sản phẩm thành công! Đã thêm 5 cây đẹp lung linh!",
    });
  } catch (err) {
    console.error("Lỗi seedProducts:", err);
    res.status(500).json({ message: "Lỗi seed" });
  }
};
