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
import Header from "./Header";

interface OrderItem {
  productId: string | number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface Order {
  id?: number;
  order_id?: number;
  _id?: string;
  created_at?: string;
  createdAt?: string;
  total_price?: number;
  totalPrice?: number;
  status: string;
  payment_method?: string;
  paymentMethod?: string;
  payment_status?: string;
  paymentStatus?: string;
  items: OrderItem[] | string;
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
        const data = await apiGet<any>("/api/orders/mine");

        console.log("📦 Raw orders data:", data);

        // ✅ FIX: Backend trả về {success, count, orders}
        const ordersArray = data.orders || data || [];

        // Parse items nếu là JSON string
        const parsedOrders = ordersArray.map((order: Order) => {
          let parsedItems: OrderItem[] = [];

          if (typeof order.items === "string") {
            try {
              parsedItems = JSON.parse(order.items);
            } catch (e) {
              console.error("❌ Lỗi parse items:", e);
              parsedItems = [];
            }
          } else {
            parsedItems = order.items || [];
          }

          return {
            ...order,
            items: parsedItems,
          };
        });

        setOrders(parsedOrders);
      } catch (e: any) {
        console.error("❌ Lỗi load orders:", e);
        setError(e?.message || "Không thể tải đơn hàng");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [user, token]);

  const getImageUrl = (image?: string) => {
    if (!image) return "/placeholder-plant.jpg";

    // đã là full URL
    if (image.startsWith("http")) return image;

    // chuẩn hoá path
    return `http://localhost:5000${
      image.startsWith("/") ? image : "/" + image
    }`;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
      case "paid":
      case "completed":
        return "bg-green-100 text-green-800";
      case "shipped":
      case "shipping":
        return "bg-blue-100 text-blue-800";
      case "processing":
      case "confirmed":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
        return "bg-gray-100 text-gray-800";
      case "canceled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatStatus = (status: string) => {
    const map: Record<string, string> = {
      delivered: "Đã giao",
      paid: "Đã thanh toán",
      completed: "Hoàn thành",
      shipped: "Đang giao",
      shipping: "Đang giao",
      processing: "Đang xử lý",
      confirmed: "Đã xác nhận",
      pending: "Chờ xác nhận",
      canceled: "Đã hủy",
    };
    return map[status.toLowerCase()] || status;
  };

  const getOrderId = (order: Order): string => {
    return String(order.order_id || order.id || order._id || "N/A");
  };

  const getCreatedDate = (order: Order): string => {
    const dateStr = order.created_at || order.createdAt;
    if (!dateStr) return "N/A";

    try {
      return new Date(dateStr).toLocaleDateString("vi-VN");
    } catch (e) {
      return dateStr;
    }
  };

  const getTotalPrice = (order: Order): number => {
    return Number(order.total_price || order.totalPrice || 0);
  };

  const getPaymentMethod = (order: Order): string => {
    return order.payment_method || order.paymentMethod || "N/A";
  };

  const getPaymentStatus = (order: Order): string => {
    return order.payment_status || order.paymentStatus || "pending";
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <Package className="h-16 w-16 text-gray-400 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Vui lòng đăng nhập
          </h2>
          <p className="text-lg text-gradient mb-8">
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
      <Header />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gradient mb-3">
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
            {orders.map((order) => {
              const orderId = getOrderId(order);
              const displayId =
                orderId.length > 8 ? orderId.slice(-8).toUpperCase() : orderId;

              return (
                <Card
                  key={orderId}
                  className="overflow-hidden border shadow-md hover:shadow-lg transition-shadow"
                >
                  <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <CardTitle className="text-xl">
                          Đơn hàng #{displayId}
                        </CardTitle>
                        <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {getCreatedDate(order)}
                          </div>
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            <span className="font-semibold text-green-700">
                              {getTotalPrice(order).toLocaleString("vi-VN")}₫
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
                      {Array.isArray(order.items) &&
                        order.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-5 py-3 border-b last:border-0"
                          >
                            <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                              <ImageWithFallback
                                src={getImageUrl(item.image)}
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
                                {Number(item.price).toLocaleString("vi-VN")}₫
                              </p>
                            </div>
                            <div className="text-right font-semibold text-lg">
                              {(
                                item.quantity * Number(item.price)
                              ).toLocaleString("vi-VN")}
                              ₫
                            </div>
                          </div>
                        ))}
                    </div>

                    <Separator className="my-6" />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                      <div>
                        <p className="text-gray-600">Thanh toán:</p>
                        <p className="font-medium">{getPaymentMethod(order)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Trạng thái thanh toán:</p>
                        <p className="font-medium capitalize">
                          {formatStatus(getPaymentStatus(order))}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-green-600">
                          {getTotalPrice(order).toLocaleString("vi-VN")}₫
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
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
