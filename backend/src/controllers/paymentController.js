export const createPayment = async (req, res) => {
  // Stub: simulate success
  try {
    res.json({ status: "success", message: "Thanh toán giả lập thành công" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

