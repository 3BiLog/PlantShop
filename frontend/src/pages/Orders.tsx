// src/pages/Orders.tsx
import { useEffect, useState } from "react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";
import { Package, Calendar, DollarSign } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../lib/store";
import { apiGet } from "../lib/utils";
import ImageWithFallback from "../components/ImageWithFallback";

// DÙNG HEADER CHUNG – ĐÃ XÓA HẾT NAV CŨ
import Header from "./Header";

interface OrderItem {
  product: string | number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface Order {
  _id: string;
  createdAt: string;
  totalPrice: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  items: OrderItem[];
}

export default function Orders() {
  const { user, token } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !token) return;

    const loadOrders = async () => {
      setLoading(true);
      try {
        const data = await apiGet<Order[]>("/api/orders/mine");
        setOrders(data || []);
      } catch (e: any) {
        setError(e?.message || "Không thể tải đơn hàng");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [user, token]); // theo dõi cả user và token

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "bg-green-100 text-green-800";
      case "shipped":
        return "bg-blue-100 text-blue-800";
      case "processing":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatStatus = (status: string) => {
    const map: Record<string, string> = {
      delivered: "Đã giao",
      shipped: "Đang giao",
      processing: "Đang xử lý",
      pending: "Chờ xác nhận",
    };
    return map[status.toLowerCase()] || status;
  };

  // Chưa đăng nhập
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />

        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <Package className="h-16 w-16 text-gray-400 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Vui lòng đăng nhập
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Bạn cần đăng nhập để xem lịch sử đơn hàng
          </p>
          <Link to="/login">
            <Button size="lg" className="bg-green-600 hover:bg-green-700">
              Đăng nhập ngay
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* DÙNG HEADER CHUNG – ĐẸP NHƯ CẢ TRANG KHÁC */}
      <Header />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Lịch sử đơn hàng
          </h1>
          <p className="text-lg text-gray-600">
            Theo dõi và quản lý các đơn hàng cây cảnh của bạn
          </p>
        </div>

        {error && (
          <div className="mb-8 p-5 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            <p className="mt-4 text-gray-600">Đang tải đơn hàng...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm">
            <Package className="h-20 w-20 text-gray-300 mx-auto mb-6" />
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">
              Chưa có đơn hàng nào
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Bạn chưa mua cây nào cả. Đi chọn vài chậu cây xinh nào!
            </p>
            <Link to="/shop">
              <Button size="lg" className="bg-green-600 hover:bg-green-700">
                Mua sắm ngay
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {orders.map((order) => (
              <Card
                key={order._id}
                className="overflow-hidden border shadow-md hover:shadow-lg transition-shadow"
              >
                <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <CardTitle className="text-xl">
                        Đơn hàng #{order._id.slice(-8).toUpperCase()}
                      </CardTitle>
                      <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(order.createdAt).toLocaleDateString(
                            "vi-VN"
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          <span className="font-semibold text-green-700">
                            {Number(order.totalPrice).toLocaleString()}đ
                          </span>
                        </div>
                      </div>
                    </div>
                    <Badge
                      className={`text-sm font-medium px-4 py-2 ${getStatusColor(
                        order.status
                      )}`}
                    >
                      {formatStatus(order.status)}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="p-6">
                  <div className="space-y-5">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-5 py-3 border-b last:border-0"
                      >
                        <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          <ImageWithFallback
                            src={item.image || "/placeholder-plant.jpg"}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">
                            {item.name}
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">
                            {item.quantity} ×{" "}
                            {Number(item.price).toLocaleString()}đ
                          </p>
                        </div>
                        <div className="text-right font-semibold text-lg">
                          {(
                            item.quantity * Number(item.price)
                          ).toLocaleString()}
                          đ
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator className="my-6" />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                    <div>
                      <p className="text-gray-600">Thanh toán:</p>
                      <p className="font-medium">{order.paymentMethod}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Trạng thái thanh toán:</p>
                      <p className="font-medium capitalize">
                        {order.paymentStatus}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-green-600">
                        {Number(order.totalPrice).toLocaleString()}đ
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 mt-8">
                    <Button variant="outline" size="sm">
                      Xem chi tiết đơn hàng
                    </Button>
                    {order.status.toLowerCase() === "delivered" && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-green-600 text-green-600"
                      >
                        Mua lại đơn này
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
