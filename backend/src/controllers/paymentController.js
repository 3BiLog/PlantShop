// backend/src/controllers/paymentController.js
import crypto from "crypto";
import querystring from "querystring";
import pool from "../config/db.js";

// ===== CẤU HÌNH VNPAY =====
const VNPAY_CONFIG = {
  tmnCode: process.env.VNPAY_TMN_CODE || "DEMO",
  hashSecret: process.env.VNPAY_HASH_SECRET || "DEMO_SECRET_KEY",
  url: process.env.VNPAY_URL || "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
  returnUrl: process.env.VNPAY_RETURN_URL || "http://localhost:5173/payment/result",
  ipnUrl: process.env.VNPAY_IPN_URL || "http://localhost:3000/api/payment/vnpay/callback",
};

// ===== HÀM TẠO CHECKSUM VNPAY =====
function createVNPayChecksum(params, secretKey) {
  const sortedParams = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      if (params[key] !== "" && params[key] !== undefined && params[key] !== null) {
        acc[key] = params[key];
      }
      return acc;
    }, {});

  const signData = querystring.stringify(sortedParams, { encode: false });
  const hmac = crypto.createHmac("sha512", secretKey);
  return hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
}

// ===== TẠO LINK THANH TOÁN VNPAY =====
export const createVNPayPayment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { orderId, amount, orderInfo, bankCode } = req.body;

    // Validate
    if (!orderId || !amount) {
      return res.status(400).json({
        success: false,
        message: "Thiếu thông tin đơn hàng",
      });
    }

    // Kiểm tra đơn hàng tồn tại
    const [orders] = await pool.query(
      "SELECT * FROM orders WHERE id = ? AND user_id = ?",
      [orderId, userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đơn hàng",
      });
    }

    // Tạo dữ liệu gửi VNPay
    const date = new Date();
    const createDate = date
      .toISOString()
      .slice(0, 19)
      .replace(/[-:]/g, "")
      .replace("T", "");
    
    const txnRef = `${orderId}_${Date.now()}`;
    const ipAddr = req.headers["x-forwarded-for"] || req.connection.remoteAddress || "127.0.0.1";

    let vnpParams = {
      vnp_Version: "2.1.0",
      vnp_Command: "pay",
      vnp_TmnCode: VNPAY_CONFIG.tmnCode,
      vnp_Amount: Math.round(amount * 100), // VNPay yêu cầu nhân 100
      vnp_CurrCode: "VND",
      vnp_TxnRef: txnRef,
      vnp_OrderInfo: orderInfo || `Thanh toan don hang #${orderId}`,
      vnp_OrderType: "other",
      vnp_Locale: "vn",
      vnp_ReturnUrl: VNPAY_CONFIG.returnUrl,
      vnp_IpAddr: ipAddr,
      vnp_CreateDate: createDate,
    };

    // Thêm bankCode nếu có
    if (bankCode) {
      vnpParams.vnp_BankCode = bankCode;
    }

    // Tạo secure hash
    const secureHash = createVNPayChecksum(vnpParams, VNPAY_CONFIG.hashSecret);
    vnpParams.vnp_SecureHash = secureHash;

    // Tạo payment URL
    const paymentUrl = `${VNPAY_CONFIG.url}?${querystring.stringify(vnpParams, { encode: true })}`;

    console.log("📤 VNPay Payment URL:", paymentUrl);

    // Lưu thông tin giao dịch vào DB
    await pool.query(
      `INSERT INTO payment_transactions 
       (order_id, request_id, vnpay_txn_ref, amount, status, created_at) 
       VALUES (?, ?, ?, ?, 'pending', NOW())`,
      [orderId, txnRef, txnRef, amount]
    );

    // Cập nhật payment_method của order
    await pool.query(
      "UPDATE orders SET payment_method = 'VNPAY' WHERE id = ?",
      [orderId]
    );

    return res.json({
      success: true,
      message: "Tạo link thanh toán thành công",
      paymentUrl: paymentUrl,
    });
  } catch (error) {
    console.error("❌ Lỗi tạo thanh toán VNPay:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi tạo thanh toán",
      error: error.message,
    });
  }
};

// ===== XỬ LÝ RETURN URL TỪ VNPAY =====
export const handleVNPayReturn = async (req, res) => {
  try {
    let vnpParams = req.query;
    const secureHash = vnpParams["vnp_SecureHash"];

    // Xóa các field không cần verify
    delete vnpParams["vnp_SecureHash"];
    delete vnpParams["vnp_SecureHashType"];

    // Verify checksum
    const checkSum = createVNPayChecksum(vnpParams, VNPAY_CONFIG.hashSecret);

    if (secureHash !== checkSum) {
      console.error("❌ VNPay checksum không hợp lệ!");
      return res.status(400).json({
        success: false,
        message: "Checksum không hợp lệ",
      });
    }

    const responseCode = vnpParams["vnp_ResponseCode"];
    const txnRef = vnpParams["vnp_TxnRef"];
    const amount = vnpParams["vnp_Amount"] / 100; // Chia 100 vì VNPay nhân 100
    const transactionNo = vnpParams["vnp_TransactionNo"];

    console.log("🔔 VNPay Return:", {
      responseCode,
      txnRef,
      amount,
      transactionNo,
    });

    // Lấy order_id từ txnRef
    const [transactions] = await pool.query(
      "SELECT order_id FROM payment_transactions WHERE vnpay_txn_ref = ?",
      [txnRef]
    );

    if (transactions.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy giao dịch",
      });
    }

    const realOrderId = transactions[0].order_id;

    // Xử lý theo responseCode
    if (responseCode === "00") {
      // Thanh toán thành công
      console.log("✅ Thanh toán VNPay thành công!");

      await pool.query(
        `UPDATE payment_transactions 
         SET status = 'success', trans_id = ?, updated_at = NOW() 
         WHERE vnpay_txn_ref = ?`,
        [transactionNo, txnRef]
      );

      await pool.query(
        "UPDATE orders SET status = 'paid', payment_status = 'paid' WHERE id = ?",
        [realOrderId]
      );

      // Xóa giỏ hàng
      const [order] = await pool.query(
        "SELECT user_id FROM orders WHERE id = ?",
        [realOrderId]
      );
      if (order.length > 0) {
        await pool.query("DELETE FROM cart_items WHERE user_id = ?", [
          order[0].user_id,
        ]);
      }

      return res.json({
        success: true,
        message: "Thanh toán thành công",
        orderId: realOrderId,
        transactionNo,
      });
    } else {
      // Thanh toán thất bại
      console.log("❌ Thanh toán VNPay thất bại:", responseCode);

      await pool.query(
        `UPDATE payment_transactions 
         SET status = 'failed', trans_id = ?, updated_at = NOW() 
         WHERE vnpay_txn_ref = ?`,
        [transactionNo || null, txnRef]
      );

      await pool.query(
        "UPDATE orders SET payment_status = 'failed' WHERE id = ?",
        [realOrderId]
      );

      return res.json({
        success: false,
        message: "Thanh toán thất bại",
        responseCode,
      });
    }
  } catch (error) {
    console.error("❌ Lỗi xử lý VNPay return:", error);
    return res.status(500).json({
      success: false,
      message: "Lỗi server",
    });
  }
};

// ===== XỬ LÝ IPN (CALLBACK) TỪ VNPAY =====
export const handleVNPayIPN = async (req, res) => {
  try {
    let vnpParams = req.query;
    const secureHash = vnpParams["vnp_SecureHash"];

    delete vnpParams["vnp_SecureHash"];
    delete vnpParams["vnp_SecureHashType"];

    const checkSum = createVNPayChecksum(vnpParams, VNPAY_CONFIG.hashSecret);

    if (secureHash !== checkSum) {
      console.error("❌ VNPay IPN checksum không hợp lệ!");
      return res.status(200).json({ RspCode: "97", Message: "Checksum failed" });
    }

    const responseCode = vnpParams["vnp_ResponseCode"];
    const txnRef = vnpParams["vnp_TxnRef"];
    const transactionNo = vnpParams["vnp_TransactionNo"];

    console.log("🔔 VNPay IPN:", { responseCode, txnRef, transactionNo });

    const [transactions] = await pool.query(
      "SELECT order_id, status FROM payment_transactions WHERE vnpay_txn_ref = ?",
      [txnRef]
    );

    if (transactions.length === 0) {
      return res.status(200).json({ RspCode: "01", Message: "Order not found" });
    }

    const realOrderId = transactions[0].order_id;
    const currentStatus = transactions[0].status;

    // Nếu đã xử lý rồi thì skip
    if (currentStatus !== "pending") {
      return res.status(200).json({ RspCode: "02", Message: "Order already confirmed" });
    }

    if (responseCode === "00") {
      await pool.query(
        `UPDATE payment_transactions 
         SET status = 'success', trans_id = ?, updated_at = NOW() 
         WHERE vnpay_txn_ref = ?`,
        [transactionNo, txnRef]
      );

      await pool.query(
        "UPDATE orders SET status = 'paid', payment_status = 'paid' WHERE id = ?",
        [realOrderId]
      );

      return res.status(200).json({ RspCode: "00", Message: "Success" });
    } else {
      await pool.query(
        `UPDATE payment_transactions 
         SET status = 'failed', trans_id = ?, updated_at = NOW() 
         WHERE vnpay_txn_ref = ?`,
        [transactionNo || null, txnRef]
      );

      await pool.query(
        "UPDATE orders SET payment_status = 'failed' WHERE id = ?",
        [realOrderId]
      );

      return res.status(200).json({ RspCode: "00", Message: "Success" });
    }
  } catch (error) {
    console.error("❌ Lỗi xử lý VNPay IPN:", error);
    return res.status(200).json({ RspCode: "99", Message: "Unknown error" });
  }
};

// ===== KIỂM TRA TRẠNG THÁI THANH TOÁN =====
export const checkPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user.id;

    const [orders] = await pool.query(
      `SELECT o.*, pt.status as payment_status, pt.trans_id, pt.vnpay_txn_ref
       FROM orders o
       LEFT JOIN payment_transactions pt ON o.id = pt.order_id
       WHERE o.id = ? AND o.user_id = ?`,
      [orderId, userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đơn hàng",
      });
    }

    return res.json({
      success: true,
      order: orders[0],
    });
  } catch (error) {
    console.error("❌ Lỗi kiểm tra trạng thái:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
    });
  }
};

// Export để tương thích
export const createPayment = createVNPayPayment;