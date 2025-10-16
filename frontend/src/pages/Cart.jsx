// src/pages/Cart.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/Container";

const Cart = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("cart") || "[]");
    setItems(stored);
  }, []);

  const updateQuantity = (id, delta) => {
    const next = items
      .map((i) => (i._id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i))
      .filter((i) => i.quantity > 0);
    setItems(next);
    localStorage.setItem("cart", JSON.stringify(next));
  };

  const removeItem = (id) => {
    const next = items.filter((i) => i._id !== id);
    setItems(next);
    localStorage.setItem("cart", JSON.stringify(next));
  };

  const total = items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0);

  return (
    <div className="pb-10">
      <Container>
        <div className="pt-6">
          <h1 className="text-2xl font-bold mb-4">Giỏ hàng</h1>
          {items.length === 0 ? (
            <div className="bg-white border rounded-xl p-8 text-center">
              <p>Giỏ hàng trống.</p>
              <Link to="/" className="inline-block mt-3 text-green-700 hover:underline">← Tiếp tục mua sắm</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {items.map((i) => (
                <div key={i._id} className="flex items-center gap-4 border p-4 rounded-xl bg-white">
                  <img src={i.image} alt={i.name} className="w-20 h-20 object-cover rounded" />
                  <div className="flex-1">
                    <h3 className="font-semibold">{i.name}</h3>
                    <p className="text-green-700 font-bold">{(i.price || 0).toLocaleString()} đ</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQuantity(i._id, -1)} className="px-3 py-1 border rounded">-</button>
                    <span>{i.quantity}</span>
                    <button onClick={() => updateQuantity(i._id, 1)} className="px-3 py-1 border rounded">+</button>
                  </div>
                  <button onClick={() => removeItem(i._id)} className="text-red-600 hover:underline">Xóa</button>
                </div>
              ))}
              <div className="text-right mt-4">
                <p className="text-xl">Tổng cộng: <span className="font-bold text-green-700">{total.toLocaleString()} đ</span></p>
                <Link to="/checkout" className="inline-block mt-3 px-6 py-3 bg-green-600 text-white rounded hover:bg-green-700">Thanh toán</Link>
              </div>
            </div>
          )}
        </div>
      </Container>
    </div>
  );
};

export default Cart;
