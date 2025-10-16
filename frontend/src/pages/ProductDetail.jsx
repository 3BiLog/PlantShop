// src/pages/ProductDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Container from "../components/Container";

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Không thể tải sản phẩm");
        setLoading(false);
      });
  }, [id]);

  const addToCart = () => {
    const stored = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingIndex = stored.findIndex((i) => i._id === product._id);
    if (existingIndex >= 0) {
      stored[existingIndex].quantity += 1;
    } else {
      stored.push({ ...product, quantity: 1 });
    }
    localStorage.setItem("cart", JSON.stringify(stored));
    alert("Đã thêm vào giỏ hàng");
  };

  if (loading) return <div className="p-8">Đang tải...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!product) return <div className="p-8">Không tìm thấy sản phẩm</div>;

  return (
    <div className="pb-10">
      <Container>
        <div className="pt-6">
          <Link to="/" className="text-green-700 hover:underline">← Quay lại</Link>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
            <div className="bg-white border rounded-xl overflow-hidden">
              <img src={product.image} alt={product.name} className="w-full h-[420px] object-cover" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{product.name}</h1>
              <p className="mt-2 text-gray-700 leading-7">{product.description}</p>
              <p className="mt-6 text-3xl text-green-700 font-extrabold">{(product.price || 0).toLocaleString()} đ</p>
              <button
                onClick={addToCart}
                className="mt-6 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow"
              >
                Thêm vào giỏ hàng
              </button>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default ProductDetail;
