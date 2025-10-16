import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "../components/Container";

const Checkout = () => {
  const [items, setItems] = useState([]);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("cart") || "[]");
    setItems(stored);
  }, []);

  const total = items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0);

  const placeOrder = async () => {
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({
          items: items.map(i => ({ product: i._id, name: i.name, image: i.image, price: i.price, quantity: i.quantity })),
          shippingAddress: { fullName, phone, address, city },
          paymentMethod
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Đặt hàng thất bại");

      // Simulate payment if needed
      if (paymentMethod !== "COD") {
        await fetch("/api/payment", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: token ? `Bearer ${token}` : "" },
          body: JSON.stringify({ orderId: data._id, method: paymentMethod })
        });
      }

      localStorage.removeItem("cart");
      navigate("/orders");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="pb-12">
      <Container>
        <div className="pt-6 grid md:grid-cols-2 gap-8">
          <div className="bg-white border rounded-xl p-6">
            <h2 className="text-xl font-bold mb-3">Thông tin giao hàng</h2>
            {error && <p className="text-red-600 mb-2">{error}</p>}
            <div className="grid gap-3">
              <input className="border p-2 rounded" placeholder="Họ tên" value={fullName} onChange={(e)=>setFullName(e.target.value)} />
              <input className="border p-2 rounded" placeholder="Số điện thoại" value={phone} onChange={(e)=>setPhone(e.target.value)} />
              <input className="border p-2 rounded" placeholder="Địa chỉ" value={address} onChange={(e)=>setAddress(e.target.value)} />
              <input className="border p-2 rounded" placeholder="Thành phố" value={city} onChange={(e)=>setCity(e.target.value)} />
              <select className="border p-2 rounded" value={paymentMethod} onChange={(e)=>setPaymentMethod(e.target.value)}>
                <option value="COD">Thanh toán khi nhận hàng (COD)</option>
                <option value="VNPay">VNPay (mô phỏng)</option>
                <option value="Momo">Momo (mô phỏng)</option>
              </select>
              <button onClick={placeOrder} className="px-4 py-2 bg-green-600 text-white rounded">Đặt hàng</button>
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold mb-3">Đơn hàng</h2>
            <div className="grid gap-3">
              {items.map(i => (
                <div key={i._id} className="flex items-center gap-3 border p-3 rounded bg-white">
                  <img src={i.image} alt={i.name} className="w-16 h-16 object-cover rounded" />
                  <div className="flex-1">
                    <p className="font-semibold">{i.name}</p>
                    <p>{i.quantity} x {(i.price||0).toLocaleString()} đ</p>
                  </div>
                </div>
              ))}
              <p className="text-right font-bold">Tổng: <span className="text-green-700">{total.toLocaleString()} đ</span></p>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default Checkout;

