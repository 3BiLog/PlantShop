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
import {
  ShoppingCart,
  Heart,
  Star,
  Search,
  Filter,
  Grid3X3,
  List,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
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
  { id: 1, name: "Cây nội thất", icon: "🏠" },
  { id: 2, name: "Cây phong thủy", icon: "🍀" },
  { id: 3, name: "Cây để bàn", icon: "💼" },
  { id: 4, name: "Cây bonsai", icon: "🌳" },
  { id: 5, name: "Cây thủy sinh", icon: "🐠" },
  { id: 6, name: "Cây ngoài trời", icon: "🌞" },
  { id: 7, name: "Cây văn phòng", icon: "🏢" },
  { id: 8, name: "Cây lọc không khí", icon: "💨" },
];

// Số sản phẩm mỗi trang - 3 hàng x 4 cột = 12 sản phẩm
const ITEMS_PER_PAGE = 12;

export default function Shop() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState("name");
  const [products, setProducts] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // State phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(ITEMS_PER_PAGE);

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
              : "/images/photo1765034055.jpg",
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

  // Reset về trang 1 khi thay đổi filter
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, sortBy]);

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

  // Tính toán phân trang
  const totalResults = filteredAndSortedPlants.length;
  const totalPages = Math.ceil(totalResults / itemsPerPage);

  // Lấy sản phẩm cho trang hiện tại
  const paginatedPlants = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredAndSortedPlants.slice(startIndex, endIndex);
  }, [filteredAndSortedPlants, currentPage, itemsPerPage]);

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(products.map((p) => p.category)))];
  }, [products]);

  // Enhanced add to cart function
  const handleAddToCart = async (plant: Plant) => {
    // Add to local store first for immediate UI feedback
    addItem({
      productId: Number(plant.id),
      name: plant.name,
      price: plant.price,
      image: plant.image,
      quantity: 1,
    });

    if (!token) {
      alert(
        "Đã thêm vào giỏ hàng! (Lưu tạm thời - hãy đăng nhập để lưu vĩnh viễn)"
      );
      return;
    }

    try {
      await apiPost("/api/cart", {
        product_id: plant.id,
        quantity: 1,
      });

      alert("✅ Đã thêm vào giỏ hàng thành công!");
    } catch (error: any) {
      console.error("Lỗi thêm vào giỏ:", error);
      removeItem(Number(plant.id));
      alert(
        error?.message || "❌ Thêm vào giỏ hàng thất bại, vui lòng thử lại"
      );
    }
  };

  // Hàm xử lý chuyển trang
  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Hàm xử lý nút "Xóa tất cả bộ lọc"
  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setSortBy("name");
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <Header />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Enhanced Header */}
        <div className="mb-12 text-center">
          <div className="flex items-center justify-center gap-3 mb-4"></div>
          <h1 className="text-4xl lg:text-6xl font-bold text-[hsl(var(--foreground))] mb-4 text-gradient">
            Khám Phá Bộ Sưu Tập
          </h1>
          <p className="text-xl text-[hsl(var(--muted-foreground))] max-w-2xl mx-auto">
            Hơn {products.length} loại cây cảnh đẹp đang chờ bạn khám phá
          </p>
        </div>

        {/* Enhanced Filters */}
        <div className="glass rounded-2xl shadow-xl border border-[hsl(var(--border)/0.5)] p-6 mb-8 animate-fade-in-up">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] h-5 w-5" />
                <Input
                  placeholder="Tìm kiếm cây, lá, chậu..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-12 text-lg border-2 focus:border-[hsl(var(--primary))] transition-colors focus-ring"
                />
              </div>
            </div>

            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className="h-12 text-lg focus-ring">
                <SelectValue placeholder="Tất cả danh mục" />
              </SelectTrigger>
              <SelectContent className="glass border border-[hsl(var(--border)/0.5)] rounded-lg shadow-xl">
                {categories.map((cat) => (
                  <SelectItem
                    key={cat}
                    value={cat}
                    className="text-base hover:bg-[hsl(var(--secondary))] transition-colors"
                  >
                    {cat === "All" ? "Tất cả danh mục" : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-12 text-lg focus-ring">
                <SelectValue placeholder="Sắp xếp" />
              </SelectTrigger>
              <SelectContent className="glass border border-[hsl(var(--border)/0.5)] rounded-lg shadow-xl">
                <SelectItem value="name">Tên (A → Z)</SelectItem>
                <SelectItem value="price-low">Giá: Thấp → Cao</SelectItem>
                <SelectItem value="price-high">Giá: Cao → Thấp</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center justify-between mt-6 pt-6 border-t border-[hsl(var(--border))]">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-[hsl(var(--muted-foreground))]">
                {totalResults} sản phẩm
              </span>
              {selectedCategory !== "All" && (
                <Badge variant="secondary" className="px-3 py-1">
                  {selectedCategory}
                </Badge>
              )}
              <span className="text-sm font-medium text-[hsl(var(--primary))]">
                Trang {currentPage} / {totalPages}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="transition-all duration-200"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="transition-all duration-200"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Enhanced Loading skeleton */}
        {loading && (
          <div
            className={`grid gap-8 ${
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            }`}
          >
            {[...Array(ITEMS_PER_PAGE)].map((_, i) => (
              <Card key={i} className="animate-pulse glass">
                <CardHeader className="p-0">
                  <div className="loading-skeleton h-64 rounded-t-2xl" />
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="h-6 loading-skeleton rounded w-4/5" />
                  <div className="h-4 loading-skeleton rounded w-full" />
                  <div className="h-10 loading-skeleton rounded mt-6" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Enhanced Product Grid/List */}
        {!loading && totalResults > 0 && (
          <>
            <div
              className={`grid gap-8 ${
                viewMode === "grid"
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  : "grid-cols-1"
              }`}
            >
              {paginatedPlants.map((plant, idx) => (
                <Card
                  key={plant.id}
                  className={`group card-hover rounded-2xl overflow-hidden border-0 shadow-lg glass animate-fade-in-up ${
                    viewMode === "list"
                      ? "flex flex-row h-48"
                      : "h-full flex-col"
                  }`}
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <CardHeader
                    className={`p-0 relative overflow-hidden ${
                      viewMode === "list" ? "w-48 flex-shrink-0" : "h-64"
                    }`}
                  >
                    <Link to={`/product/${plant.id}`}>
                      <div className="overflow-hidden h-full">
                        <ImageWithFallback
                          src={plant.image}
                          alt={plant.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                    </Link>
                    {plant.featured && (
                      <Badge className="absolute top-4 left-4 gradient-primary text-white font-bold px-3 py-1 shadow-lg">
                        <Sparkles className="h-3 w-3 mr-1" />
                        Nổi bật
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-4 right-4 glass hover:bg-white/90 shadow-lg rounded-full h-10 w-10 transition-all duration-300 hover:scale-110"
                    >
                      <Heart className="h-4 w-4 text-[hsl(var(--accent))] hover:fill-current transition-all" />
                    </Button>
                  </CardHeader>

                  <div className="flex flex-col flex-1">
                    <CardContent className="p-6 flex-1">
                      <div className="flex justify-between items-start mb-3 gap-2">
                        <Link
                          to={`/product/${plant.id}`}
                          className="hover:text-[hsl(var(--primary))] transition-colors flex-1"
                        >
                          <CardTitle className="text-xl font-bold line-clamp-2 group-hover:text-[hsl(var(--primary))] transition-colors">
                            {plant.name}
                          </CardTitle>
                        </Link>
                        <div className="flex items-center gap-1 bg-yellow-50 px-2.5 py-1 rounded-lg flex-shrink-0">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs font-semibold text-yellow-700">
                            4.8
                          </span>
                        </div>
                      </div>

                      <p className="text-[hsl(var(--muted-foreground))] text-sm line-clamp-2 mb-4">
                        {plant.description}
                      </p>

                      <div className="flex items-center justify-between mb-4">
                        <span className="text-2xl font-bold text-[hsl(var(--primary))]">
                          {plant.price.toLocaleString()}đ
                        </span>
                        <Badge
                          variant="secondary"
                          className="text-sm px-3 py-1 bg-[hsl(var(--secondary))]"
                        >
                          {plant.category}
                        </Badge>
                      </div>
                    </CardContent>

                    <CardFooter className="p-6 pt-0 flex gap-3">
                      <Link to={`/product/${plant.id}`} className="flex-1">
                        <Button
                          variant="outline"
                          className="w-full h-12 text-base font-medium border-[hsl(var(--primary))] text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))]/5 transition-all duration-300 hover:scale-105"
                        >
                          Xem chi tiết
                        </Button>
                      </Link>
                      <Button
                        onClick={() => handleAddToCart(plant)}
                        disabled={!plant.inStock}
                        size="icon"
                        className="h-12 w-12 btn-primary disabled:opacity-50 hover:scale-110 transition-all duration-300"
                      >
                        <ShoppingCart className="h-6 w-6" />
                      </Button>
                    </CardFooter>
                  </div>
                </Card>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-6 mt-12">
                <Button
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                  variant="outline"
                  className="border-[hsl(var(--primary))] text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))]/5 disabled:opacity-50 disabled:cursor-not-allowed bg-transparent transition-all duration-300 flex items-center gap-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Trước
                </Button>

                <div className="flex gap-2">
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    // Hiển thị tối đa 7 nút trang
                    const showPage =
                      pageNum === 1 ||
                      pageNum === totalPages ||
                      (pageNum >= currentPage - 1 &&
                        pageNum <= currentPage + 1) ||
                      (currentPage <= 3 && pageNum <= 5) ||
                      (currentPage >= totalPages - 2 &&
                        pageNum >= totalPages - 4);

                    if (!showPage) {
                      if (
                        (pageNum === currentPage - 2 && currentPage > 3) ||
                        (pageNum === currentPage + 2 &&
                          currentPage < totalPages - 2)
                      ) {
                        return (
                          <span
                            key={idx}
                            className="w-10 h-10 flex items-center justify-center"
                          >
                            ...
                          </span>
                        );
                      }
                      return null;
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-10 h-10 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center ${
                          currentPage === pageNum
                            ? "btn-primary shadow-lg scale-110"
                            : "border border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:border-[hsl(var(--primary))] hover:scale-105"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <Button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center gap-2"
                >
                  Tiếp
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}

        {/* Enhanced No Results */}
        {!loading && totalResults === 0 && (
          <div className="text-center py-20 glass rounded-2xl shadow-xl animate-scale-in">
            <div className="relative mb-8">
              <Search className="h-20 w-20 text-[hsl(var(--muted-foreground))]/30 mx-auto" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-[hsl(var(--primary))]/20 border-t-[hsl(var(--primary))] rounded-full animate-spin"></div>
              </div>
            </div>
            <h3 className="text-3xl font-bold text-[hsl(var(--foreground))] mb-4">
              Không tìm thấy sản phẩm nào
            </h3>
            <p className="text-lg text-[hsl(var(--muted-foreground))] mb-8 max-w-md mx-auto">
              Hãy thử thay đổi từ khóa tìm kiếm hoặc bỏ bớt bộ lọc nhé!
            </p>
            <Button
              size="lg"
              onClick={handleClearFilters}
              className="btn-primary h-14 px-10 text-lg hover:scale-105 transition-all duration-300"
            >
              <Filter className="mr-2 h-5 w-5" />
              Xóa tất cả bộ lọc
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
