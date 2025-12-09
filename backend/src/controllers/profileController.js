// backend/controllers/profileController.js
import bcrypt from "bcrypt";
import pool from "../config/db.js";

// Lấy thông tin profile đầy đủ
export const getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const [users] = await pool.query(
      `SELECT 
        id, 
        name, 
        email, 
        phone, 
        address,
        city,
        role,
        created_at
      FROM users 
      WHERE id = ?`,
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }
    
    const user = users[0];
    
    // Format dữ liệu trả về
    const profile = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      address: user.address || "",
      city: user.city || "",
      role: user.role,
      joinedDate: user.created_at
    };
    
    res.json({
      success: true,
      profile
    });
    
  } catch (err) {
    console.error("Lỗi lấy thông tin profile:", err);
    res.status(500).json({ 
      success: false,
      message: "Lỗi server khi lấy thông tin profile" 
    });
  }
};

// Cập nhật thông tin cá nhân
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, address, city } = req.body;
    
    // Validate dữ liệu
    if (!name || name.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Tên không được để trống"
      });
    }
    
    // Kiểm tra phone format nếu có
    if (phone && phone.trim() !== "") {
      const phoneRegex = /^(0|\+84)(3[2-9]|5[6|8|9]|7[0|6-9]|8[1-6|8-9]|9[0-9])[0-9]{7}$/;
      if (!phoneRegex.test(phone)) {
        return res.status(400).json({
          success: false,
          message: "Số điện thoại không hợp lệ"
        });
      }
    }
    
    // Chuẩn bị câu lệnh update
    const updateFields = [];
    const updateValues = [];
    
    if (name) {
      updateFields.push("name = ?");
      updateValues.push(name.trim());
    }
    
    if (phone !== undefined) {
      updateFields.push("phone = ?");
      updateValues.push(phone.trim() || null);
    }
    
    if (address !== undefined) {
      updateFields.push("address = ?");
      updateValues.push(address.trim() || null);
    }
    
    if (city !== undefined) {
      updateFields.push("city = ?");
      updateValues.push(city.trim() || null);
    }
    
    // Thêm thời gian cập nhật
    updateFields.push("updated_at = NOW()");
    
    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Không có dữ liệu để cập nhật"
      });
    }
    
    // Thêm userId vào cuối mảng values
    updateValues.push(userId);
    
    const query = `
      UPDATE users 
      SET ${updateFields.join(", ")}
      WHERE id = ?
    `;
    
    const [result] = await pool.query(query, updateValues);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng"
      });
    }
    
    // Lấy lại thông tin đã cập nhật
    const [updatedUsers] = await pool.query(
      `SELECT id, name, email, phone, address, city, role 
       FROM users WHERE id = ?`,
      [userId]
    );
    
    res.json({
      success: true,
      message: "Cập nhật thông tin thành công",
      user: updatedUsers[0]
    });
    
  } catch (err) {
    console.error("Lỗi cập nhật profile:", err);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi cập nhật thông tin"
    });
  }
};

// Đổi mật khẩu
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword, confirmPassword } = req.body;
    
    // Validate dữ liệu
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ các trường mật khẩu"
      });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu mới phải có ít nhất 6 ký tự"
      });
    }
    
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu mới và xác nhận mật khẩu không khớp"
      });
    }
    
    if (newPassword === currentPassword) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu mới không được trùng với mật khẩu cũ"
      });
    }
    
    // Lấy thông tin user hiện tại
    const [users] = await pool.query(
      "SELECT id, password FROM users WHERE id = ?",
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng"
      });
    }
    
    const user = users[0];
    
    // Kiểm tra mật khẩu hiện tại
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu hiện tại không đúng"
      });
    }
    
    // Hash mật khẩu mới
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    // Cập nhật mật khẩu mới
    const [result] = await pool.query(
      `UPDATE users 
       SET password = ?, updated_at = NOW()
       WHERE id = ?`,
      [hashedPassword, userId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(500).json({
        success: false,
        message: "Không thể cập nhật mật khẩu"
      });
    }
    
    res.json({
      success: true,
      message: "Đổi mật khẩu thành công"
    });
    
  } catch (err) {
    console.error("Lỗi đổi mật khẩu:", err);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi đổi mật khẩu"
    });
  }
};