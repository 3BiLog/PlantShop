// src/pages/ProductDetail.tsx
import { useEffect, useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import {
  ShoppingCart,
  Heart,
  Star,
  Minus,
  Plus,
  ArrowLeft,
} from "lucide-react";
import { Link, useParams, Navigate } from "react-router-dom";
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
  careInstructions?: string;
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

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [quantity, setQuantity] = useState(1);
  const [plant, setPlant] = useState<Plant | null>(null);
  const [loading, setLoading] = useState(true);

  const addItem = useCartStore((state) => state.addItem);
  const { token } = useAuthStore();

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const loadProduct = async () => {
      setLoading(true);
      try {
        const data = await apiGet<any>(`/api/products/${id}`);

        const mappedPlant: Plant = {
          id: String(data._id || data.id),
          name: data.name || "Cây không tên",
          price: Number(data.price) || 0,
          description: data.description || "Chưa có mô tả.",
          image:
            data.images && data.images.length > 0
              ? getImageUrl(data.images[0])
              : "/placeholder-plant.jpg",
          category:
            categoriesList.find((c) => c.id === data.category_id)?.name ||
            "Chưa xác định",
          careInstructions:
            data.careInstructions ||
            "Đặt nơi có ánh sáng gián tiếp. Tưới khi đất khô 2-3cm.",
          featured: data.featured === 1 || data.featured === true,
          inStock: (data.stock ?? 10) > 0,
        };

        setPlant(mappedPlant);
      } catch (err) {
        console.error("Không tải được sản phẩm:", err);
        setPlant(null);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  // ✅ SỬA HÀM THÊM VÀO GIỎ HÀNG
  const handleAddToCart = async () => {
    if (!plant) return;

    // Nếu chưa đăng nhập → chỉ lưu local
    if (!token) {
      addItem(
        {
          id: plant.id,
          name: plant.name,
          price: plant.price,
          image: plant.image,
        },
        quantity
      );
      alert(
        `Đã thêm ${quantity} cây vào giỏ hàng! (Lưu tạm thời - hãy đăng nhập để lưu vĩnh viễn)`
      );
      setQuantity(1);
      return;
    }

    // Nếu đã đăng nhập → gọi API
    try {
      await apiPost("/api/cart", {
        product_id: plant.id,
        quantity: quantity,
      });

      // Sau đó update local store
      addItem(
        {
          id: plant.id,
          name: plant.name,
          price: plant.price,
          image: plant.image,
        },
        quantity
      );

      alert(`✅ Đã thêm ${quantity} cây vào giỏ hàng thành công!`);
      setQuantity(1);
    } catch (error: any) {
      console.error("Lỗi thêm vào giỏ:", error);
      alert(
        error?.message || "❌ Thêm vào giỏ hàng thất bại, vui lòng thử lại"
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4" />
          <p className="text-lg text-gray-600">Đang tải sản phẩm...</p>
        </div>
      </div>
    );
  }

  if (!plant) {
    return <Navigate to="/shop" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
          <Link to="/" className="hover:text-green-600">
            Trang chủ
          </Link>
          <span>›</span>
          <Link to="/shop" className="hover:text-green-600">
            Cửa hàng
          </Link>
          <span>›</span>
          <span className="text-gray-900 font-medium truncate max-w-xs">
            {plant.name}
          </span>
        </div>

        {/* Quay lại */}
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 mb-8 text-lg font-medium"
        >
          <ArrowLeft className="h-5 w-5" />
          Quay lại cửa hàng
        </Link>

        {/* Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <div className="relative">
            <div className="overflow-hidden rounded-2xl bg-gray-100 shadow-lg">
              <ImageWithFallback
                src={plant.image}
                alt={plant.name}
                className="w-full h-96 lg:h-[600px] object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
            {plant.featured && (
              <Badge className="absolute top-4 left-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 text-sm font-bold">
                Nổi bật
              </Badge>
            )}
          </div>

          <div className="space-y-8">
            <div>
              <div className="flex items-start justify-between">
                <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                  {plant.name}
                </h1>
                <Button variant="ghost" size="lg" className="hover:bg-gray-100">
                  <Heart className="h-6 w-6" />
                </Button>
              </div>

              <div className="flex items-center gap-4 mt-4">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-6 w-6 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <span className="text-lg font-medium text-gray-700">
                  4.8 (124 đánh giá)
                </span>
                <Badge variant="secondary" className="text-sm px-3 py-1">
                  {plant.category}
                </Badge>
              </div>

              <p className="mt-6 text-lg text-gray-700 leading-relaxed">
                {plant.description}
              </p>
            </div>

            <Separator />

            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <span className="text-5xl font-bold text-green-600">
                  {plant.price.toLocaleString()}đ
                </span>
                <Badge
                  variant={plant.inStock ? "default" : "destructive"}
                  className="text-lg px-6 py-3"
                >
                  {plant.inStock ? "Còn hàng" : "Hết hàng"}
                </Badge>
              </div>

              <div className="flex items-center gap-6">
                <span className="text-lg font-medium">Số lượng:</span>
                <div className="flex items-center border-2 border-gray-300 rounded-lg">
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-5 w-5" />
                  </Button>
                  <span className="w-20 text-center text-xl font-bold py-3">
                    {quantity}
                  </span>
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={handleAddToCart}
                  disabled={!plant.inStock}
                  size="lg"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-lg h-14 font-semibold"
                >
                  <ShoppingCart className="h-6 w-6 mr-3" />
                  Thêm vào giỏ hàng
                </Button>
                <Button
                  disabled={!plant.inStock}
                  size="lg"
                  variant="outline"
                  className="text-lg h-14 px-8 font-medium border-2"
                >
                  Mua ngay
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Card className="border-0 shadow-xl">
          <CardContent className="p-8 lg:p-12">
            <Tabs defaultValue="care" className="w-full">
              <TabsList className="grid w-full grid-cols-3 h-14 text-lg">
                <TabsTrigger value="care">Hướng dẫn chăm sóc</TabsTrigger>
                <TabsTrigger value="details">Thông tin chi tiết</TabsTrigger>
                <TabsTrigger value="reviews">Đánh giá (124)</TabsTrigger>
              </TabsList>

              <TabsContent value="care" className="mt-10">
                <h3 className="text-2xl font-bold mb-6">
                  Cách chăm sóc {plant.name}
                </h3>
                <p className="text-lg text-gray-700 leading-relaxed mb-10">
                  {plant.careInstructions}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      label: "Ánh sáng",
                      value: "Sáng gián tiếp",
                      color: "green",
                    },
                    {
                      label: "Tưới nước",
                      value: "Khi đất khô 2-3cm",
                      color: "blue",
                    },
                    {
                      label: "Độ ẩm",
                      value: "Trung bình - cao",
                      color: "purple",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={`text-center p-8 rounded-2xl bg-${item.color}-50 border-2 border-${item.color}-200`}
                    >
                      <div
                        className={`text-2xl font-bold text-${item.color}-600`}
                      >
                        {item.label}
                      </div>
                      <p className="text-gray-700 mt-3">{item.value}</p>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="details" className="mt-10 space-y-6">
                <h3 className="text-2xl font-bold">Thông tin sản phẩm</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-lg">
                  <div>
                    <span className="font-medium">Danh mục:</span>{" "}
                    {plant.category}
                  </div>
                  <div>
                    <span className="font-medium">Giá:</span>{" "}
                    {plant.price.toLocaleString()}đ
                  </div>
                  <div>
                    <span className="font-medium">Tình trạng:</span>{" "}
                    {plant.inStock ? "Còn hàng" : "Hết hàng"}
                  </div>
                  <div>
                    <span className="font-medium">Nổi bật:</span>{" "}
                    {plant.featured ? "Có" : "Không"}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="mt-10">
                <h3 className="text-2xl font-bold mb-8">Khách hàng nói gì</h3>
                <div className="space-y-8">
                  {[
                    {
                      name: "Lan Anh",
                      rating: 5,
                      text: "Cây đẹp lung linh, đóng gói cẩn thận, giao nhanh! Sẽ ủng hộ tiếp!",
                    },
                    {
                      name: "Minh Quân",
                      rating: 4,
                      text: "Cây khỏe, lá xanh mướt. Hướng dẫn chăm sóc rất hữu ích cho newbie như mình.",
                    },
                  ].map((review) => (
                    <div
                      key={review.name}
                      className="border-b pb-8 last:border-0"
                    >
                      <div className="flex items-center gap-4 mb-4">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-6 w-6 ${
                                i < review.rating
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="font-semibold text-lg">
                          {review.name}
                        </span>
                      </div>
                      <p className="text-gray-700 text-lg leading-relaxed">
                        {review.text}
                      </p>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
