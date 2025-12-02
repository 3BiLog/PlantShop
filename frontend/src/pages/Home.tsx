// src/pages/Home.tsx
import { useEffect, useState } from "react";
import { Button } from "../components/ui/button";
// Thêm Leaf vào dòng import này (đã có sẵn các icon khác rồi)

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { ShoppingCart, Heart, Star, Leaf } from "lucide-react";
import { Link } from "react-router-dom";
import { useCartStore } from "../lib/store";
import ImageWithFallback from "../components/ImageWithFallback";

// DÙNG HEADER CHUNG – ĐÃ XÓA HẾT NAV + FOOTER CŨ
import Header from "./Header";

interface Plant {
  id: number | string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  featured: boolean;
}

export default function Home() {
  const addItem = useCartStore((state) => state.addItem);

  const [featuredPlants, setFeaturedPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFeaturedPlants = async () => {
      try {
        const response = await fetch("/api/products/featured"); // hoặc /api/plants/featured tùy backend
        if (!response.ok) throw new Error("Không tải được sản phẩm");
        const data = await response.json();
        setFeaturedPlants(data);
      } catch (err: any) {
        setError("Không thể tải sản phẩm nổi bật");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedPlants();
  }, []);

  return (
    <>
      {/* DÙNG HEADER CHUNG – ĐẸP NHƯ CẢ DASHBOARD & CART */}
      <Header />

      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
        {/* Hero Section */}
        <section className="relative py-20 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Bring Nature
              <span className="text-green-600 block">Into Your Home</span>
            </h1>
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Khám phá bộ sưu tập cây cảnh đẹp được tuyển chọn kỹ lưỡng – từ cây
              trong nhà, cây ngoại thất đến thảo mộc thơm. Phù hợp cho cả người
              mới bắt đầu và dân chơi cây chuyên nghiệp!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/shop">
                <Button
                  size="lg"
                  className="bg-green-600 hover:bg-green-700 text-lg px-8"
                >
                  Mua ngay
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="text-lg px-8">
                Tìm hiểu thêm
              </Button>
            </div>
          </div>
        </section>

        {/* Featured Plants */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Sản phẩm nổi bật
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Những cây được yêu thích nhất – đẹp, dễ chăm, hợp mọi không gian
              </p>
            </div>

            {loading && (
              <div className="text-center py-16">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
                <p className="mt-4 text-gray-600">Đang tải sản phẩm...</p>
              </div>
            )}

            {error && (
              <div className="text-center py-16">
                <p className="text-red-600 text-lg">{error}</p>
              </div>
            )}

            {!loading && !error && featuredPlants.length === 0 && (
              <div className="text-center py-16">
                <p className="text-gray-500 text-lg">
                  Chưa có sản phẩm nổi bật
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {featuredPlants.map((plant) => (
                <Card
                  key={plant.id}
                  className="group hover:shadow-xl transition-all duration-300 overflow-hidden"
                >
                  <CardHeader className="p-0 relative">
                    <div className="aspect-square overflow-hidden bg-gray-100">
                      <ImageWithFallback
                        src={plant.image}
                        alt={plant.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <Badge className="absolute top-3 left-3 bg-green-600 text-white">
                      Nổi bật
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-3 right-3 bg-white/80 backdrop-blur hover:bg-white shadow-md"
                    >
                      <Heart className="h-5 w-5" />
                    </Button>
                  </CardHeader>

                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <CardTitle className="text-lg line-clamp-2">
                        {plant.name}
                      </CardTitle>
                      <div className="flex items-center gap-1 ml-2">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm text-gray-600">4.8</span>
                      </div>
                    </div>

                    <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                      {plant.description || "Cây cảnh đẹp, dễ chăm sóc"}
                    </p>

                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-green-600">
                        {plant.price.toLocaleString()}đ
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {plant.category}
                      </Badge>
                    </div>
                  </CardContent>

                  <CardFooter className="p-5 pt-0 flex gap-3">
                    <Link to={`/product/${plant.id}`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        Xem chi tiết
                      </Button>
                    </Link>
                    <Button
                      onClick={() => addItem(String(plant.id))}
                      size="icon"
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <ShoppingCart className="h-5 w-5" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Shop by Category */}
        <section className="py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Mua theo danh mục
              </h2>
              <p className="text-lg text-gray-600">
                Chọn cây phù hợp với không gian và phong cách của bạn
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  name: "Cây trong nhà",
                  cat: "Trong nhà",
                  gradient: "from-green-100 to-emerald-100",
                },
                {
                  name: "Cây ngoài trời",
                  cat: "Cây ngoài trời",
                  gradient: "from-blue-100 to-cyan-100",
                },
                {
                  name: "Thảo mộc & Rau thơm",
                  cat: "Thảo mộc & Rau thơm",
                  gradient: "from-purple-100 to-pink-100",
                },
              ].map((item) => (
                <Link
                  key={item.cat}
                  to={`/shop?category=${item.cat}`}
                  className="group block"
                >
                  <div
                    className={`relative overflow-hidden rounded-2xl h-80 bg-gradient-to-br ${item.gradient} shadow-lg group-hover:shadow-2xl transition-all duration-500`}
                  >
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                      <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-8 py-6 shadow-xl group-hover:scale-110 transition-transform">
                        <h3 className="text-3xl font-bold text-gray-800 mb-3">
                          {item.name}
                        </h3>
                        <p className="text-gray-700">Khám phá ngay →</p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Footer đơn giản (giữ lại vì đẹp) */}
        <footer className="bg-gray-900 text-white py-16 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Leaf className="h-8 w-8 text-green-500" />
              <span className="text-3xl font-bold">PlantShop</span>
            </div>
            <p className="text-gray-400 max-w-2xl mx-auto mb-8">
              Mang thiên nhiên đến từng góc nhà – chất lượng cao, giá tốt, giao
              hàng nhanh
            </p>
            <p className="text-sm text-gray-500">
              © 2025 PlantShop. Tất cả quyền được bảo lưu.
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}
