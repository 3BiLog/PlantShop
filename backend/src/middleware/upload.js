// src/middleware/upload.js
import multer from "multer";
import path from "path";
import fs from "fs";

// Tạo folder uploads nếu chưa có
const uploadFolder = "uploads";
if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadFolder); // Lưu vào folder 'uploads'
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext); // Tên file: timestamp + extension
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB mỗi file
});

export default upload;
