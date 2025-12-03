import { useEffect, useState, useRef } from "react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
  ShoppingCart,
  Heart,
  Star,
  Leaf,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useCartStore, useAuthStore } from "../lib/store";
import ImageWithFallback from "../components/ImageWithFallback";
import { apiGet } from "../lib/utils";
import { getImageUrl } from "../lib/utils";
import Header from "./Header";

interface Plant {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  featured: boolean;
  inStock: boolean;
}

const categories = [
  { id: 1, name: "Cây nội thất" },
  { id: 2, name: "Cây phong thủy" },
  { id: 3, name: "Cây để bàn" },
  { id: 4, name: "Cây bonsai" },
  { id: 5, name: "Cây thủy sinh" },
  { id: 6, name: "Cây ngoài trời" },
  { id: 7, name: "Cây văn phòng" },
  { id: 8, name: "Cây lọc không khí" },
];

export default function Home() {
  const addItem = useCartStore((state) => state.addItem);
  const token = useAuthStore((state) => state.token);

  const [featuredPlants, setFeaturedPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);

  // Carousel
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollCategory = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const width = scrollRef.current.clientWidth / 3; // 3 items mỗi lần
      scrollRef.current.scrollBy({
        left: direction === "left" ? -width : width,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    const loadFeatured = async () => {
      setLoading(true);
      try {
        const data = await apiGet<any[]>("/api/products/featured");
        const mapped: Plant[] = data.map((p) => ({
          id: String(p._id || p.id),
          name: p.name || "Cây không tên",
          price: Number(p.price) || 0,
          description: p.description || "Cây cảnh đẹp, dễ chăm sóc",
          image:
            p.images && p.images.length > 0
              ? getImageUrl(p.images[0])
              : "/placeholder-plant.jpg",
          category:
            categories.find((c) => c.id === p.category_id)?.name ||
            "Chưa xác định",
          featured: p.featured === 1 || p.featured === true,
          inStock: (p.stock ?? 10) > 0,
        }));
        setFeaturedPlants(mapped);
      } catch (err) {
        console.error("Lỗi tải sản phẩm nổi bật:", err);
        setFeaturedPlants([]);
      } finally {
        setLoading(false);
      }
    };

    loadFeatured();
  }, []);

  const gradients = [
    "from-green-100 to-emerald-100",
    "from-blue-100 to-cyan-100",
    "from-purple-100 to-pink-100",
    "from-yellow-100 to-orange-100",
    "from-red-100 to-pink-100",
    "from-teal-100 to-cyan-100",
    "from-lime-100 to-green-100",
    "from-indigo-100 to-purple-100",
  ];

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
        {/* Hero */}
        <section className="py-20 px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Bring Nature
            <span className="text-green-600 block">Into Your Home</span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Khám phá bộ sưu tập cây cảnh đẹp được tuyển chọn kỹ lưỡng – từ cây
            trong nhà, cây ngoại thất đến thảo mộc thơm.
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
        </section>

        {/* Featured Plants */}
        <section className="py-16 px-4 max-w-7xl mx-auto">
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

          {!loading && featuredPlants.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {featuredPlants.map((plant) => (
                <Card
                  key={plant.id}
                  className="group hover:shadow-2xl transition-all duration-300 rounded-2xl overflow-hidden border-0 shadow-lg"
                >
                  <CardHeader className="p-0 relative">
                    <Link to={`/product/${plant.id}`}>
                      <div className="overflow-hidden">
                        <ImageWithFallback
                          src={plant.image}
                          alt={plant.name}
                          className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                    </Link>
                    {plant.featured && (
                      <Badge className="absolute top-4 left-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold px-4 py-2">
                        Nổi bật
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-4 right-4 bg-white/90 backdrop-blur hover:bg-white shadow-md"
                    >
                      <Heart className="h-5 w-5" />
                    </Button>
                  </CardHeader>

                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <Link
                        to={`/product/${plant.id}`}
                        className="hover:text-green-600"
                      >
                        <CardTitle className="text-xl font-bold line-clamp-2">
                          {plant.name}
                        </CardTitle>
                      </Link>
                      <div className="flex items-center gap-1">
                        <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">4.8</span>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                      {plant.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-bold text-green-600">
                        {plant.price.toLocaleString()}đ
                      </span>
                      <Badge variant="secondary" className="text-sm px-3 py-1">
                        {plant.category}
                      </Badge>
                    </div>
                  </CardContent>

                  <CardFooter className="p-6 pt-0 flex gap-3">
                    <Link to={`/product/${plant.id}`} className="flex-1">
                      <Button
                        variant="outline"
                        className="w-full h-12 text-base font-medium"
                      >
                        Xem chi tiết
                      </Button>
                    </Link>
                    <Button
                      onClick={() => addItem(plant.id)}
                      disabled={!plant.inStock}
                      size="icon"
                      className="h-12 w-12 bg-green-600 hover:bg-green-700 disabled:opacity-50"
                    >
                      <ShoppingCart className="h-6 w-6" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}

          {!loading && featuredPlants.length === 0 && (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">Chưa có sản phẩm nổi bật</p>
            </div>
          )}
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

            <div className="relative">
              {/* Nút mũi tên trái */}
              <button
                onClick={() => scrollCategory("left")}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white rounded-full shadow hover:bg-gray-100"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              {/* Nút mũi tên phải */}
              <button
                onClick={() => scrollCategory("right")}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white rounded-full shadow hover:bg-gray-100"
              >
                <ChevronRight className="h-6 w-6" />
              </button>

              {/* Carousel */}
              <div ref={scrollRef} className="flex gap-6 overflow-hidden">
                {categories.map((cat, index) => (
                  <Link
                    key={cat.id}
                    to={`/shop?category=${cat.name}`}
                    className="flex-shrink-0 w-1/3"
                  >
                    <div
                      className={`relative overflow-hidden rounded-2xl h-80 bg-gradient-to-br ${
                        gradients[index % gradients.length]
                      } shadow-lg group hover:shadow-2xl transition-all duration-500`}
                    >
                      <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                        <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-8 py-6 shadow-xl group-hover:scale-110 transition-transform">
                          <h3 className="text-3xl font-bold text-gray-800 mb-3">
                            {cat.name}
                          </h3>
                          <p className="text-gray-700">Khám phá ngay →</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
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
