// src/utils/seed.js  ← PHIÊN BẢN CUỐI CÙNG HOÀN HẢO – CHẠY NGON, VÀO ADMIN NGAY!!!

import pool from "../config/db.js";
import bcrypt from "bcrypt";

export const seedAll = async () => {
  try {
    console.log("BẮT ĐẦU SEED DỮ LIỆU – ĐỢI TÍ NHÉ BRO...");

    // 0. Seed danh mục trước (bắt buộc!)
    await pool.query(`INSERT IGNORE INTO categories (id, name) VALUES 
      (1, 'Cây để bàn'),
      (2, 'Cây dây leo'),
      (3, 'Sen đá & Xương rồng'),
      (4, 'Cây có hoa')`);
    console.log("SEED DANH MỤC THÀNH CÔNG – 4 LOẠI CÂY ĐÃ SẴN SÀNG!");

    // 1. Seed sản phẩm
    const [productRows] = await pool.query(
      "SELECT COUNT(*) AS count FROM products"
    );
    const productCount = productRows[0].count;

    if (productCount === 0) {
      console.log("Không có sản phẩm → Đang thêm 7 cây đẹp xịn mịn...");
      const sampleProducts = [
        {
          name: "Monstera Deliciosa",
          price: 250000,
          category_id: 1,
          description: "Nữ hoàng lá xẻ",
          image:
            "https://images.unsplash.com/photo-1614597347036-221ab3b0fb70?w=1200",
          stock: 20,
        },
        {
          name: "Snake Plant (Lưỡi Hổ)",
          price: 180000,
          category_id: 1,
          description: "Lọc không khí cực mạnh",
          image:
            "https://images.unsplash.com/photo-1592394704612-08f2e9d8a7f5?w=1200",
          stock: 35,
        },
        {
          name: "Peace Lily",
          price: 220000,
          category_id: 4,
          description: "Hoa trắng thanh lịch",
          image:
            "https://images.unsplash.com/photo-1598899134739-24b8e0c6f2c2?w=1200",
          stock: 15,
        },
        {
          name: "Cây Kim Tiền",
          price: 280000,
          category_id: 1,
          description: "Tiền vào như nước",
          image:
            "https://images.unsplash.com/photo-1593482712818-9d2d9e2f8b5a?w=1200",
          stock: 18,
        },
        {
          name: "Sen Đá Mix",
          price: 45000,
          category_id: 3,
          description: "Chịu hạn siêu đỉnh",
          image:
            "https://images.unsplash.com/photo-1614597396930-cd6760b99f7c?w=1200",
          stock: 80,
        },
        {
          name: "Trầu Bà Vàng",
          price: 120000,
          category_id: 2,
          description: "Leo tường đẹp mê hồn",
          image:
            "https://images.unsplash.com/photo-1614597978413-2a1d9c4b8f5e?w=1200",
          stock: 40,
        },
        {
          name: "Fiddle Leaf Fig",
          price: 450000,
          category_id: 1,
          description: "Cây sang chảnh thượng lưu",
          image:
            "https://images.unsplash.com/photo-1593482892392-5e7b053e6b0f?w=1200",
          stock: 8,
        },
      ];

      sampleProducts.forEach(async (p, index) => {
        // 3 sản phẩm đầu tiên cho là nổi bật
        const featured = index < 3 ? 1 : 0;
        await pool.query(
          `INSERT INTO products (name, price, category_id, description, image, stock, featured, in_stock, created_at) 
           VALUES (?, ?, ?, ?, ?, ?, ?, 1, NOW())`,
          [p.name, p.price, p.category_id, p.description, p.image, p.stock, featured]
        );
      });
      console.log("SEED SẢN PHẨM THÀNH CÔNG – 7 CÂY ĐÃ VÀO SHOP!");
    }

    // 2. Seed admin
    const adminEmail = process.env.ADMIN_EMAIL || "admin@gmail.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123456";
    const adminName = "Quản Trị Viên PlantShop";

    const [adminExists] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [adminEmail]
    );

    if (adminExists.length === 0) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await pool.query(
        `INSERT INTO users (name, email, password, role, is_admin, created_at) 
         VALUES (?, ?, ?, 'admin', 1, NOW())`,
        [adminName, adminEmail, passwordHash]
      );
      console.log("SEED ADMIN THÀNH CÔNG!");
      console.log(`Email: ${adminEmail}`);
      console.log(`Mật khẩu: ${adminPassword}`);
      console.log("ĐĂNG NHẬP NGAY: http://localhost:5173/login");
    }

    console.log("SEED HOÀN TẤT 100% – SHOP CÂY XANH CỦA MÀY ĐÃ HOÀN HẢO!!!");
  } catch (err) {
    console.error("LỖI KHI SEED:", err.message);
  }
};
