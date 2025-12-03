// src/controllers/productController.js
import pool from "../config/db.js"; // MySQL pool

// LẤY TẤT CẢ SẢN PHẨM
export const getProducts = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, category_id, name, price, stock, description, images, featured, in_stock, created_at
      FROM products
      ORDER BY created_at DESC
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
      `SELECT id, category_id, name, price, stock, description, images, featured, in_stock, created_at
       FROM products
       WHERE id = ?`,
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

    // Validate bắt buộc
    if (!name || !price || !category_id) {
      return res
        .status(400)
        .json({ message: "Tên, giá và category_id là bắt buộc!" });
    }

    const categoryId = Number(category_id);
    if (!categoryId)
      return res.status(400).json({ message: "category_id không hợp lệ!" });

    // Kiểm tra category tồn tại
    const [cat] = await pool.query("SELECT id FROM categories WHERE id = ?", [
      categoryId,
    ]);
    if (cat.length === 0)
      return res.status(400).json({ message: "category_id không tồn tại!" });

    // Xử lý hình ảnh upload
    const images = req.files?.map((file) => `/uploads/${file.filename}`) || [];

    const featuredFlag = featured === "true" || featured === true ? 1 : 0;
    if (stock === undefined || stock === "")
      return res.status(400).json({ message: "Stock không được để trống" });
    const stockNumber = Number(stock);

    // INSERT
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

    const [product] = await pool.query("SELECT * FROM products WHERE id = ?", [
      result.insertId,
    ]);
    res.status(201).json(product[0]);
  } catch (err) {
    console.error("Lỗi addProduct:", err);
    res.status(500).json({ message: "Thêm sản phẩm thất bại!" });
  }
};

// CẬP NHẬT SẢN PHẨM
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, category_id, description, stock, featured } = req.body;

    if (!name || !price)
      return res.status(400).json({ message: "Tên và giá là bắt buộc!" });

    const categoryId = category_id ? Number(category_id) : null;
    if (categoryId) {
      const [cat] = await pool.query("SELECT id FROM categories WHERE id = ?", [
        categoryId,
      ]);
      if (cat.length === 0)
        return res.status(400).json({ message: "category_id không tồn tại!" });
    }

    const images = req.files?.map((file) => `/uploads/${file.filename}`) || [];
    const imagesJSON = images.length > 0 ? JSON.stringify(images) : undefined;

    if (stock === undefined || stock === "")
      return res.status(400).json({ message: "Stock không được để trống" });
    const stockNumber = Number(stock);
    const featuredFlag = featured === "true" || featured === true ? 1 : 0;

    // Build query
    let query = `UPDATE products SET name=?, price=?, category_id=?, description=?, stock=?, featured=?`;
    const queryParams = [
      name,
      Number(price),
      categoryId,
      description || "",
      stockNumber,
      featuredFlag,
    ];
    if (imagesJSON) {
      query += `, images=?`;
      queryParams.push(imagesJSON);
    }
    query += ` WHERE id=?`;
    queryParams.push(id);

    const [result] = await pool.query(query, queryParams);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });

    const [updated] = await pool.query("SELECT * FROM products WHERE id=?", [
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
    const [result] = await pool.query("DELETE FROM products WHERE id=?", [id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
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
      SELECT id, category_id, name, price, stock, description, images, featured, in_stock, created_at
      FROM products
      WHERE featured=1
      ORDER BY created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error("Lỗi getFeaturedProducts:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};
