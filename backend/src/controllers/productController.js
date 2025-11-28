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
  try {
    const { name, price, category_id, description, stock, featured } = req.body;

    // Validate các trường bắt buộc
    if (!name || !price || !category_id) {
      return res
        .status(400)
        .json({ message: "Tên, giá và category_id là bắt buộc!" });
    }

    // Chuyển category_id sang number và kiểm tra
    const categoryId = Number(category_id);
    if (!categoryId) {
      return res.status(400).json({ message: "category_id không hợp lệ!" });
    }

    // Kiểm tra category tồn tại trong DB
    const [catRows] = await pool.query(
      "SELECT id FROM categories WHERE id = ?",
      [categoryId]
    );
    if (catRows.length === 0) {
      return res
        .status(400)
        .json({ message: "category_id không tồn tại trong DB" });
    }

    // Xử lý hình ảnh upload
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map((file) => `/uploads/${file.filename}`);
    }

    // Xử lý featured
    const featuredFlag = featured === "true" || featured === true ? 1 : 0;

    // Xử lý stock
    if (stock === undefined || stock === "") {
      return res.status(400).json({ message: "Stock không được để trống" });
    }
    const stockNumber = Number(stock);

    // Insert vào DB
    const [result] = await pool.query(
      `INSERT INTO products 
       (name, price, category_id, description, images, stock, featured, in_stock)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        name,
        Number(price),
        categoryId,
        description || "",
        JSON.stringify(images),
        stockNumber,
        featuredFlag,
      ]
    );

    // Lấy sản phẩm vừa thêm
    const [product] = await pool.query(`SELECT * FROM products WHERE id = ?`, [
      result.insertId,
    ]);

    res.status(201).json(product[0]);
  } catch (err) {
    console.error("Lỗi addProduct:", err);
    res.status(500).json({ message: "Thêm sản phẩm thất bại!" });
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

// Lấy sản phẩm nổi bật
export const getFeaturedProducts = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.featured = 1
      ORDER BY p.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error("Lỗi getFeaturedProducts:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};
