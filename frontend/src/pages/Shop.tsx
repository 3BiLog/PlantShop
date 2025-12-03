// src/pages/Shop.tsx
import { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { ShoppingCart, Heart, Star, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { apiGet, apiPost, getImageUrl } from "../lib/utils";
import { useAuthStore, useCartStore } from "../lib/store";
import ImageWithFallback from "../components/ImageWithFallback";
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

const categoriesList = [
  { id: 1, name: "Cây nội thất" },
  { id: 2, name: "Cây phong thủy" },
  { id: 3, name: "Cây để bàn" },
  { id: 4, name: "Cây bonsai" },
  { id: 5, name: "Cây thủy sinh" },
  { id: 6, name: "Cây ngoài trời" },
  { id: 7, name: "Cây văn phòng" },
  { id: 8, name: "Cây lọc không khí" },
];

export default function Shop() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState("name");
  const [products, setProducts] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);

  const { addItem, removeItem } = useCartStore();
  const { token } = useAuthStore();

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        const data = await apiGet<any[]>("/api/products");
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
            categoriesList.find((c) => c.id === p.category_id)?.name ||
            "Chưa xác định",
          featured: p.featured === 1 || p.featured === true,
          inStock: (p.stock ?? 10) > 0,
        }));
        setProducts(mapped);
      } catch (err) {
        console.error("Lỗi tải sản phẩm:", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  const filteredAndSortedPlants = useMemo(() => {
    let filtered = products;

    if (searchTerm) {
      const term = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)
      );
    }

    if (selectedCategory !== "All") {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "name":
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return sorted;
  }, [products, searchTerm, selectedCategory, sortBy]);

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(products.map((p) => p.category)))];
  }, [products]);

  // src/pages/Shop.tsx

  // HÀM THÊM VÀO GIỎ HÀNG - FIX ĐỒNG BỘ
  const handleAddToCart = async (plant: Plant) => {
    // ✅ Bước 1: Thêm vào local store trước (để UI phản hồi ngay)
    addItem({
      id: plant.id,
      name: plant.name,
      price: plant.price,
      image: plant.image,
    });

    // Nếu chưa đăng nhập → chỉ lưu local
    if (!token) {
      alert(
        "Đã thêm vào giỏ hàng! (Lưu tạm thời - hãy đăng nhập để lưu vĩnh viễn)"
      );
      return;
    }

    // ✅ Bước 2: Nếu đã đăng nhập → gọi API để lưu lên server
    try {
      await apiPost("/api/cart", {
        product_id: plant.id,
        quantity: 1,
      });

      alert("✅ Đã thêm vào giỏ hàng thành công!");
    } catch (error: any) {
      console.error("Lỗi thêm vào giỏ:", error);

      // ❌ NẾU GỌI API THẤT BẠI → XÓA KHỎI LOCAL STORE
      removeItem(plant.id); // <-- QUAN TRỌNG: Phải import removeItem từ useCartStore

      alert(
        error?.message || "❌ Thêm vào giỏ hàng thất bại, vui lòng thử lại"
      );
    }
  };

  const totalResults = filteredAndSortedPlants.length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Tiêu đề */}
        <div className="mb-10">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-3">
            Cửa hàng cây xanh
          </h1>
          <p className="text-lg text-gray-600">
            Hơn {products.length} cây cảnh đẹp đang chờ bạn khám phá
          </p>
        </div>

        {/* Bộ lọc */}
        <div className="bg-white rounded-2xl shadow-lg border p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Tìm kiếm cây, lá, chậu..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 h-12 text-lg border-2 focus:border-green-500"
              />
            </div>

            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className="h-12 text-lg">
                <SelectValue placeholder="Tất cả danh mục" />
              </SelectTrigger>
              <SelectContent
                sideOffset={5}
                className="z-[99999] bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg"
              >
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat} className="text-base">
                    {cat === "All" ? "Tất cả danh mục" : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-12 text-lg">
                <SelectValue placeholder="Sắp xếp" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Tên (A → Z)</SelectItem>
                <SelectItem value="price-low">Giá: Thấp → Cao</SelectItem>
                <SelectItem value="price-high">Giá: Cao → Thấp</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="p-0">
                  <div className="bg-gray-200 h-64 rounded-t-2xl" />
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="h-6 bg-gray-200 rounded w-4/5" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-10 bg-gray-200 rounded mt-6" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Danh sách sản phẩm */}
        {!loading && totalResults > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredAndSortedPlants.map((plant) => (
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
                    onClick={() => handleAddToCart(plant)}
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

        {/* Không có kết quả */}
        {!loading && totalResults === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
            <Search className="h-20 w-20 text-gray-300 mx-auto mb-6" />
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Không tìm thấy sản phẩm nào
            </h3>
            <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
              Hãy thử thay đổi từ khóa hoặc bỏ bớt bộ lọc nhé!
            </p>
            <Button
              size="lg"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("All");
                setSortBy("name");
              }}
              className="bg-green-600 hover:bg-green-700 h-14 px-10 text-lg"
            >
              Xóa tất cả bộ lọc
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
