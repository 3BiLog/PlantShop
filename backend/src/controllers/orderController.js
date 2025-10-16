import Order from "../models/orderModel.js";

export const placeOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    const totalPrice = (items || []).reduce(
      (sum, i) => sum + (i.price || 0) * (i.quantity || 0),
      0
    );
    const order = await Order.create({
      user: req.user.userId,
      items,
      shippingAddress,
      paymentMethod: paymentMethod || "COD",
      totalPrice
    });
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const listMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

