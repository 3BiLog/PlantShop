import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/Container";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        setError("Không thể tải sản phẩm");
        setLoading(false);
      });
  }, []);

  return (
    <div className="pb-10">
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
        <Container>
          <div className="py-14">
            <h1 className="text-4xl font-extrabold">Khám phá thế giới cây xanh</h1>
            <p className="mt-2 text-white/90">Cây cảnh giúp không gian sống trong lành và phong cách hơn.</p>
            <Link to="#products" className="inline-block mt-6 px-5 py-2.5 bg-white text-green-700 font-semibold rounded shadow hover:shadow-md">Mua ngay</Link>
          </div>
        </Container>
      </div>
      <Container>
        <div id="products" className="mt-10">
          <div className="flex items-end justify-between mb-4">
            <h2 className="text-2xl font-bold">Sản phẩm nổi bật</h2>
            <span className="text-sm text-gray-500">{products.length} sản phẩm</span>
          </div>
          {loading && <p>Đang tải sản phẩm...</p>}
          {error && <p className="text-red-500">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <div key={p._id} className="bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
                <img src={p.image} alt={p.name} className="w-full h-44 object-cover" />
                <div className="p-4">
                  <h3 className="font-semibold line-clamp-1">{p.name}</h3>
                  <p className="text-green-700 font-bold mt-1">{(p.price || 0).toLocaleString()} đ</p>
                  <Link
                    to={`/product/${p._id}`}
                    className="inline-block mt-3 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Xem chi tiết
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default Home;
