import React, { useEffect, useState } from "react";
import Container from "../components/Container";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch("/api/orders/mine", {
      headers: { Authorization: token ? `Bearer ${token}` : "" }
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Không tải được đơn hàng");
        setOrders(data);
      })
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="pb-10">
      <Container>
        <div className="pt-6">
          <h1 className="text-2xl font-bold mb-4">Đơn hàng của tôi</h1>
          {error && <p className="text-red-600 mb-2">{error}</p>}
          <div className="grid gap-4">
            {orders.map((o) => (
              <div key={o._id} className="border p-4 rounded-xl bg-white">
                <p className="font-semibold">Mã đơn: {o._id}</p>
                <p className="text-sm text-gray-600">Trạng thái: {o.status}</p>
                <div className="mt-2 grid gap-1">
                  {o.items.map((i, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span>{i.name} x {i.quantity}</span>
                      <span>{(i.price||0).toLocaleString()} đ</span>
                    </div>
                  ))}
                </div>
                <p className="text-right font-bold mt-2">Tổng: {(o.totalPrice||0).toLocaleString()} đ</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default Orders;

