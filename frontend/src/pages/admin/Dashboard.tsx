import { useState, useEffect, useMemo } from "react";
import {
  Eye,
  Filter,
  CheckCircle,
  Truck,
  Package as PackageIcon,
  Clock,
  TrendingUp,
  Star,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { toast } from "../../components/ui/use-toast";
import {
  Leaf,
  Edit,
  Trash2,
  DollarSign,
  Package,
  Users,
  X,
  Calendar,
  TrendingUp as ChartIcon,
} from "lucide-react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../lib/store";
import { apiGet, apiPost, apiPut, apiDelete } from "../../lib/utils";
import Header from "../Header";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

// ===== COLOR SCHEME =====
const COLORS = {
  primary: "#2D5A27", // Xanh rừng sâu
  secondary: "#F7F5F3", // Kem ấm
  accent: "#E8B4A0", // Terracotta
  white: "#FFFFFF",
  gray: {
    50: "#F9FAFB",
    100: "#F3F4F6",
    200: "#E5E7EB",
    300: "#D1D5DB",
    400: "#9CA3AF",
    500: "#6B7280",
    600: "#4B5563",
    700: "#374151",
    800: "#1F2937",
    900: "#111827",
  },
};

// ===== INTERFACES =====
interface OrderResponse {
  success?: boolean;
  count?: number;
  orders: Order[];
}

interface Plant {
  _id?: string;
  id?: string | number;
  name: string;
  price: number;
  category_id?: number;
  category?: string;
  image?: string;
  images?: string[];
  description?: string;
  careInstructions?: string;
  featured?: boolean;
  stock?: number;
}

interface OrderItem {
  productId?: string | number;
  product_id?: string | number;
  id?: string | number;
  name: string;
  price: number | string;
  quantity: number;
  image?: string;
  images?: string[];
}

interface Order {
  _id?: string;
  id?: number | string;
  order_id?: number | string;
  totalPrice?: number | string;
  total_price?: number | string;
  status: string;
  user?: { name: string };
  user_name?: string;
  customer_name?: string;
  createdAt?: string;
  created_at?: string;
  payment_method?: string;
  paymentMethod?: string;
  payment_status?: string;
  paymentStatus?: string;
  shipping_address?: string;
  phone?: string;
  items?: OrderItem[] | string | any;
}

// ===== CHARTS COMPONENTS =====

// 1. Biểu đồ doanh thu theo thời gian
function RevenueChart({ orders }: { orders: Order[] }) {
  const [timeRange, setTimeRange] = useState<"day" | "month" | "year">("month");

  const revenueData = useMemo(() => {
    const now = new Date();
    const data = [];

    if (timeRange === "day") {
      // Last 7 days
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(now.getDate() - i);
        const dateStr = date.toLocaleDateString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
        });

        const dailyOrders = orders.filter((order) => {
          const orderDate = new Date(order.createdAt || order.created_at || "");
          return orderDate.toDateString() === date.toDateString();
        });

        const revenue = dailyOrders.reduce(
          (sum, order) => sum + getTotalPrice(order),
          0
        );

        data.push({ date: dateStr, revenue });
      }
    } else if (timeRange === "month") {
      // Last 6 months
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(now.getMonth() - i);
        const monthStr = date.toLocaleDateString("vi-VN", {
          month: "short",
          year: "numeric",
        });

        const monthlyOrders = orders.filter((order) => {
          const orderDate = new Date(order.createdAt || order.created_at || "");
          return (
            orderDate.getMonth() === date.getMonth() &&
            orderDate.getFullYear() === date.getFullYear()
          );
        });

        const revenue = monthlyOrders.reduce(
          (sum, order) => sum + getTotalPrice(order),
          0
        );

        data.push({ date: monthStr, revenue });
      }
    } else if (timeRange === "year") {
      // Last 5 years
      for (let i = 4; i >= 0; i--) {
        const year = now.getFullYear() - i;
        const yearlyOrders = orders.filter((order) => {
          const orderDate = new Date(order.createdAt || order.created_at || "");
          return orderDate.getFullYear() === year;
        });

        const revenue = yearlyOrders.reduce(
          (sum, order) => sum + getTotalPrice(order),
          0
        );

        data.push({ date: `${year}`, revenue });
      }
    }

    return data;
  }, [orders, timeRange]);

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">
          Doanh thu theo thời gian
        </CardTitle>
        <div className="flex items-center gap-2">
          <ChartIcon className="h-4 w-4 text-green-600" />
          <Select
            value={timeRange}
            onValueChange={(v: "day" | "month" | "year") => setTimeRange(v)}
          >
            <SelectTrigger className="w-[120px] h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Theo ngày</SelectItem>
              <SelectItem value="month">Theo tháng</SelectItem>
              <SelectItem value="year">Theo năm</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={revenueData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} tickMargin={10} />
              <YAxis
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                formatter={(value) => [
                  `${Number(value).toLocaleString()}đ`,
                  "Doanh thu",
                ]}
                labelFormatter={(label) => `Thời gian: ${label}`}
              />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#10b981"
                fill="url(#colorRevenue)"
                fillOpacity={0.6}
                strokeWidth={2}
                name="Doanh thu"
              />
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

// 2. Top 4 cây cảnh bán chạy
function TopProductsChart({
  orders,
  products,
}: {
  orders: Order[];
  products: Plant[];
}) {
  const topProducts = useMemo(() => {
    if (orders.length === 0) {
      return [];
    }

    const productSales = new Map<
      string | number,
      {
        id: string | number;
        name: string;
        quantity: number;
        revenue: number;
        image?: string;
      }
    >();

    orders.forEach((order) => {
      try {
        const items = getOrderItems(order);

        if (items.length === 0) {
          return;
        }

        items.forEach((item) => {
          const productId = item.productId || item.product_id || item.id;

          if (!productId) return;

          const current = productSales.get(productId) || {
            id: productId,
            name: item.name,
            quantity: 0,
            revenue: 0,
            image: item.image,
          };

          current.quantity += item.quantity;
          current.revenue += item.quantity * Number(item.price);
          productSales.set(productId, current);
        });
      } catch (error) {
        console.error("Error processing order:", error);
      }
    });

    const sorted = Array.from(productSales.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 4);

    return sorted;
  }, [orders]);

  const chartData = topProducts.map((product) => ({
    name:
      product.name.length > 15
        ? product.name.substring(0, 15) + "..."
        : product.name,
    quantity: product.quantity,
    revenue: product.revenue,
  }));

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

  return (
    <Card className="h-full">
      {" "}
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">
          Top 4 sản phẩm bán chạy
        </CardTitle>
        <Star className="h-4 w-4 text-yellow-600" />
      </CardHeader>
      <CardContent className="h-[300px]">
        {topProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-6 h-full items-center">
            {/* LEFT – PIE */}
            <div className="flex justify-center items-center">
              <ResponsiveContainer width={240} height={240}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={2}
                    dataKey="quantity"
                  >
                    {chartData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}`, "Đã bán"]} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* RIGHT – LIST */}
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-medium text-sm">{product.name}</p>
                      <p className="text-xs text-gray-500">
                        Đã bán: {product.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-sm">
                    {product.revenue.toLocaleString()}đ
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400">
            <PackageIcon className="h-12 w-12 mb-2" />
            <p>Chưa có dữ liệu bán hàng</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ===== ORDER MANAGEMENT COMPONENT =====
function OrderManagement({
  orders,
  setOrders,
}: {
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
}) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(false);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      setLoading(true);
      await apiPut(`/api/orders/${orderId}`, { status: newStatus });

      setOrders((prev) =>
        prev.map((o) =>
          getOrderId(o) === orderId ? { ...o, status: newStatus } : o
        )
      );

      toast({
        title: "Cập nhật thành công!",
        description: `Đơn hàng #${orderId.slice(-6)} đã chuyển sang ${
          STATUS_MAP[newStatus]?.label
        }`,
      });

      // Keep dialog open to show updated info
      if (selectedOrder) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (err: any) {
      toast({
        title: "Lỗi",
        description: err?.message || "Cập nhật thất bại",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    confirmed: orders.filter((o) => o.status === "confirmed").length,
    shipping: orders.filter((o) => o.status === "shipping").length,
    completed: orders.filter(
      (o) => o.status === "completed" || o.status === "paid"
    ).length,
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setStatusFilter("all")}
        >
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">Tổng đơn</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
          </CardContent>
        </Card>
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setStatusFilter("pending")}
        >
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">Chờ xác nhận</p>
              <p className="text-2xl font-bold text-yellow-600">
                {stats.pending}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setStatusFilter("confirmed")}
        >
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">Đã xác nhận</p>
              <p className="text-2xl font-bold text-blue-600">
                {stats.confirmed}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setStatusFilter("shipping")}
        >
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">Đang giao</p>
              <p className="text-2xl font-bold text-purple-600">
                {stats.shipping}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setStatusFilter("completed")}
        >
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">Hoàn thành</p>
              <p className="text-2xl font-bold text-green-600">
                {stats.completed}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-4">
        <Filter className="h-5 w-5 text-gray-500" />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả đơn hàng</SelectItem>
            <SelectItem value="pending">Chờ xác nhận</SelectItem>
            <SelectItem value="confirmed">Đã xác nhận</SelectItem>
            <SelectItem value="shipping">Đang giao</SelectItem>
            <SelectItem value="completed">Hoàn thành</SelectItem>
            <SelectItem value="paid">Đã thanh toán</SelectItem>
            <SelectItem value="canceled">Đã hủy</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-gray-500">
          Hiển thị {filteredOrders.length} đơn hàng
        </p>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <PackageIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Không có đơn hàng nào</p>
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => {
            const orderId = getOrderId(order);
            const displayId = orderId.length > 6 ? orderId.slice(-6) : orderId;
            const StatusIcon = STATUS_MAP[order.status]?.icon || PackageIcon;

            return (
              <Card key={orderId} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div
                        className={`p-3 rounded-full ${
                          STATUS_MAP[order.status]?.color || "bg-gray-100"
                        }`}
                      >
                        <StatusIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">
                          Đơn hàng #{displayId}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                          <span>👤 {getUserName(order)}</span>
                          <span>📅 {getCreatedDate(order)}</span>
                          <span>💳 {getPaymentMethod(order)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold text-xl text-green-600">
                          {getTotalPrice(order).toLocaleString("vi-VN")}₫
                        </p>
                        <div className="flex gap-2 mt-2">
                          <Badge className={STATUS_MAP[order.status]?.color}>
                            {STATUS_MAP[order.status]?.label || order.status}
                          </Badge>
                          <Badge
                            className={
                              PAYMENT_STATUS_MAP[getPaymentStatus(order)]?.color
                            }
                          >
                            {PAYMENT_STATUS_MAP[getPaymentStatus(order)]?.label}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedOrder(order);
                          setOpenDetail(true);
                        }}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Chi tiết
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Order Detail Dialog */}
      <Dialog open={openDetail} onOpenChange={setOpenDetail}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white text-black">
          <DialogHeader>
            <DialogTitle>
              Chi tiết đơn hàng #
              {selectedOrder ? getOrderId(selectedOrder).slice(-6) : ""}
            </DialogTitle>
            <DialogDescription>
              Quản lý và cập nhật trạng thái đơn hàng
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6">
              {/* Order Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-600">Khách hàng</Label>
                  <p className="font-semibold">{getUserName(selectedOrder)}</p>
                </div>
                <div>
                  <Label className="text-gray-600">Ngày đặt</Label>
                  <p className="font-semibold">
                    {getCreatedDate(selectedOrder)}
                  </p>
                </div>
                <div>
                  <Label className="text-gray-600">
                    Phương thức thanh toán
                  </Label>
                  <p className="font-semibold">
                    {getPaymentMethod(selectedOrder)}
                  </p>
                </div>
                <div>
                  <Label className="text-gray-600">Trạng thái thanh toán</Label>
                  <Badge
                    className={
                      PAYMENT_STATUS_MAP[getPaymentStatus(selectedOrder)]?.color
                    }
                  >
                    {PAYMENT_STATUS_MAP[getPaymentStatus(selectedOrder)]?.label}
                  </Badge>
                </div>
              </div>

              {/* Shipping Address */}
              <div>
                <Label className="text-gray-600">Địa chỉ giao hàng</Label>
                <p className="font-semibold">
                  {getShippingAddress(selectedOrder)}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  SĐT: {getPhone(selectedOrder)}
                </p>
              </div>

              {/* Order Items */}
              <div>
                <Label className="text-gray-600 mb-3 block">Sản phẩm</Label>
                <div className="space-y-3">
                  {getOrderItems(selectedOrder).map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
                    >
                      <img
                        src={
                          item.image
                            ? `http://localhost:5000${item.image}`
                            : "/placeholder.jpg"
                        }
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-600">
                          {item.quantity} ×{" "}
                          {Number(item.price).toLocaleString("vi-VN")}₫
                        </p>
                      </div>
                      <p className="font-semibold">
                        {(item.quantity * Number(item.price)).toLocaleString(
                          "vi-VN"
                        )}
                        ₫
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Tổng cộng:</span>
                  <span className="text-2xl font-bold text-green-600">
                    {getTotalPrice(selectedOrder).toLocaleString("vi-VN")}₫
                  </span>
                </div>
              </div>

              {/* Update Status */}
              <div>
                <Label>Cập nhật trạng thái đơn hàng</Label>
                <Select
                  value={selectedOrder.status}
                  onValueChange={(newStatus) => {
                    if (
                      confirm(
                        `Xác nhận chuyển sang trạng thái "${STATUS_MAP[newStatus]?.label}"?`
                      )
                    ) {
                      handleUpdateStatus(getOrderId(selectedOrder), newStatus);
                    }
                  }}
                  disabled={loading}
                >
                  <SelectTrigger className="mt-2 bg-white text-black border">
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent className="bg-white text-black border shadow-lg">
                    <SelectItem value="pending">Chờ xác nhận</SelectItem>
                    <SelectItem value="confirmed">Đã xác nhận</SelectItem>
                    <SelectItem value="shipping">Đang giao hàng</SelectItem>
                    <SelectItem value="completed">Hoàn thành</SelectItem>
                    <SelectItem value="canceled">Hủy đơn</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDetail(false)}>
              Đóng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ===== PRODUCT ITEM COMPONENT =====
function ProductItem({
  plant,
  categories,
  onUpdate,
  onDelete,
}: {
  plant: Plant;
  categories: { id: number; name: string }[];
  onUpdate: (id: number, data: any) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingLocal, setEditingLocal] = useState<any>({
    ...plant,
    newImages: [] as File[],
  });

  useEffect(() => {
    setEditingLocal({ ...plant, newImages: [] });
  }, [plant]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!editingLocal.name?.trim()) {
      toast({
        title: "Lỗi",
        description: "Tên sản phẩm không được để trống",
        variant: "destructive",
      });
      return;
    }

    if (!editingLocal.price || Number(editingLocal.price) <= 0) {
      toast({
        title: "Lỗi",
        description: "Giá phải lớn hơn 0",
        variant: "destructive",
      });
      return;
    }

    if (
      editingLocal.stock === undefined ||
      editingLocal.stock === "" ||
      Number(editingLocal.stock) < 0
    ) {
      toast({
        title: "Lỗi",
        description: "Số lượng không hợp lệ",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);

      await onUpdate(Number(plant.id), editingLocal);

      setOpenEdit(false);
    } catch (err: any) {
      toast({
        title: "Lỗi",
        description: err?.message || "Cập nhật thất bại",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setLoading(true);

      await onDelete(Number(plant.id));

      setOpenDelete(false);
    } catch (err: any) {
      toast({
        title: "Lỗi",
        description: err?.message || "Xóa thất bại",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card>
        <CardContent className="p-6">
          <div className="flex gap-4">
            <img
              src={
                plant.images?.[0]
                  ? `http://localhost:5000${plant.images[0]}`
                  : plant.image
                  ? `http://localhost:5000${plant.image}`
                  : "/placeholder.jpg"
              }
              alt={plant.name}
              className="w-24 h-24 object-cover rounded-lg"
            />

            <div className="flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">{plant.name}</h3>

                  {plant.stock !== undefined && plant.stock !== null && (
                    <p className="text-sm text-gray-600 mt-1">
                      Số lượng: {plant.stock}
                    </p>
                  )}

                  {/* ✅ CATEGORY TỪ MYSQL */}
                  <p className="text-sm text-gray-600">
                    {categories.find((c) => c.id === plant.category_id)?.name ||
                      "Chưa phân loại"}
                  </p>

                  <p className="text-green-600 font-bold mt-2">
                    {plant.price.toLocaleString()}đ
                  </p>
                </div>

                <div className="flex gap-2">
                  {Boolean(plant.featured) && (
                    <Badge variant="default" className="bg-yellow-500">
                      Nổi bật
                    </Badge>
                  )}
                </div>
              </div>

              {plant.description && (
                <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                  {plant.description}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setOpenEdit(true)}
              >
                <Edit className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(Number(plant.id))}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={openEdit} onOpenChange={setOpenEdit}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader>
            <DialogTitle
              className="text-xl font-bold"
              style={{ color: COLORS.primary }}
            >
              Sửa sản phẩm
            </DialogTitle>
            <DialogDescription className="text-gray-600">
              Cập nhật thông tin sản phẩm
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <Label className="font-medium" style={{ color: COLORS.primary }}>
                Tên *
              </Label>
              <Input
                value={editingLocal.name}
                onChange={(e) =>
                  setEditingLocal({ ...editingLocal, name: e.target.value })
                }
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label className="font-medium" style={{ color: COLORS.primary }}>
                Giá *
              </Label>
              <Input
                type="number"
                value={editingLocal.price}
                onChange={(e) =>
                  setEditingLocal({ ...editingLocal, price: e.target.value })
                }
                required
                min="0"
                className="mt-1"
              />
            </div>

            <div>
              <Label className="font-medium" style={{ color: COLORS.primary }}>
                Số lượng *
              </Label>
              <Input
                type="number"
                value={editingLocal.stock ?? ""}
                onChange={(e) =>
                  setEditingLocal({
                    ...editingLocal,
                    stock:
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                  })
                }
                required
                min="0"
                className="mt-1"
              />
            </div>

            <div>
              <Label className="font-medium" style={{ color: COLORS.primary }}>
                Danh mục *
              </Label>
              <Select
                value={
                  editingLocal.category_id !== undefined
                    ? String(editingLocal.category_id)
                    : ""
                }
                onValueChange={(v) =>
                  setEditingLocal({
                    ...editingLocal,
                    category_id: Number(v),
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn danh mục" />
                </SelectTrigger>

                <SelectContent className="bg-white">
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="font-medium" style={{ color: COLORS.primary }}>
                Mô tả
              </Label>
              <Textarea
                value={editingLocal.description || ""}
                onChange={(e) =>
                  setEditingLocal({
                    ...editingLocal,
                    description: e.target.value,
                  })
                }
                rows={3}
                className="mt-1"
              />
            </div>

            <div>
              <Label className="font-medium" style={{ color: COLORS.primary }}>
                Ảnh mới (nếu muốn thay)
              </Label>
              <Input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) =>
                  setEditingLocal({
                    ...editingLocal,
                    newImages: [
                      ...editingLocal.newImages,
                      ...Array.from(e.target.files || []),
                    ],
                  })
                }
                className="mt-1"
              />
              <div className="mt-2 flex gap-2 flex-wrap">
                {(editingLocal.newImages || []).map((f: File, i: number) => (
                  <div
                    key={i}
                    className="w-16 h-16 overflow-hidden rounded relative"
                  >
                    <img
                      src={URL.createObjectURL(f)}
                      alt={f.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...editingLocal.newImages];
                        updated.splice(i, 1);
                        setEditingLocal({
                          ...editingLocal,
                          newImages: updated,
                        });
                      }}
                      className="absolute top-0 right-0 text-white rounded-full p-1 hover:opacity-80"
                      style={{ backgroundColor: COLORS.accent }}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={editingLocal.featured}
                onChange={(e) =>
                  setEditingLocal({
                    ...editingLocal,
                    featured: e.target.checked,
                  })
                }
                id="featured-edit"
                className="w-4 h-4 rounded"
              />
              <Label
                htmlFor="featured-edit"
                className="font-medium"
                style={{ color: COLORS.primary }}
              >
                Nổi bật
              </Label>
            </div>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenEdit(false)}
                disabled={loading}
                className="hover:bg-opacity-90"
                style={{ borderColor: COLORS.primary, color: COLORS.primary }}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="text-white hover:opacity-90"
                style={{ backgroundColor: COLORS.primary }}
              >
                {loading ? "Đang cập nhật..." : "Cập nhật"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog - ĐÃ THÊM MÀU TAILWIND */}
      <Dialog open={openDelete} onOpenChange={setOpenDelete}>
        <DialogContent className="bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle
              className="text-xl font-bold"
              style={{ color: COLORS.primary }}
            >
              Xác nhận xóa
            </DialogTitle>
            <DialogDescription className="text-gray-600 pt-2">
              Bạn có chắc muốn xóa "
              <span className="font-semibold" style={{ color: COLORS.primary }}>
                {plant.name}
              </span>
              "? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setOpenDelete(false)}
              disabled={loading}
              className="hover:bg-gray-50 transition-colors"
              style={{ borderColor: COLORS.primary, color: COLORS.primary }}
            >
              Hủy
            </Button>
            <Button
              onClick={handleDelete}
              disabled={loading}
              className="text-white hover:opacity-90 transition-opacity"
              style={{ backgroundColor: COLORS.accent }}
            >
              {loading ? "Đang xóa..." : "Xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

const STATUS_MAP: Record<string, any> = {
  pending: {
    label: "Chờ xác nhận",
    color: "bg-yellow-100 text-yellow-800",
    icon: Clock,
  },
  confirmed: {
    label: "Đã xác nhận",
    color: "bg-blue-100 text-blue-800",
    icon: CheckCircle,
  },
  shipping: {
    label: "Đang giao",
    color: "bg-purple-100 text-purple-800",
    icon: Truck,
  },
  completed: {
    label: "Hoàn thành",
    color: "bg-green-100 text-green-800",
    icon: PackageIcon,
  },
  paid: {
    label: "Đã thanh toán",
    color: "bg-green-100 text-green-800",
    icon: CheckCircle,
  },
  canceled: {
    label: "Đã hủy",
    color: "bg-red-100 text-red-800",
    icon: PackageIcon,
  },
};

const PAYMENT_STATUS_MAP: Record<string, any> = {
  pending: { label: "Chưa thanh toán", color: "bg-gray-100 text-gray-800" },
  paid: { label: "Đã thanh toán", color: "bg-green-100 text-green-800" },
  failed: { label: "Thất bại", color: "bg-red-100 text-red-800" },
  refunded: { label: "Đã hoàn tiền", color: "bg-blue-100 text-blue-800" },
};

// ===== HELPER FUNCTIONS =====
const getOrderId = (order: Order): string => {
  const id = order._id || order.id || order.order_id;
  return String(id || "N/A");
};

const getTotalPrice = (order: Order): number => {
  const price = order.totalPrice || order.total_price;
  if (typeof price === "string") {
    return Number(price) || 0;
  }
  return Number(price || 0);
};

const getOrderItems = (order: Order): OrderItem[] => {
  if (!order.items) {
    return [];
  }

  try {
    // Nếu items là string JSON
    if (typeof order.items === "string") {
      const parsed = JSON.parse(order.items);

      // Nếu parsed là mảng, trả về luôn
      if (Array.isArray(parsed)) {
        return parsed.map((item: any) => ({
          productId: item.productId || item.product_id || item.id || 0,
          name: item.name || "Sản phẩm không tên",
          price: item.price || 0,
          quantity: item.quantity || 0,
          image: item.image || item.images?.[0] || "",
        }));
      }

      // Nếu parsed là object có items property
      if (parsed.items && Array.isArray(parsed.items)) {
        return parsed.items.map((item: any) => ({
          productId: item.productId || item.product_id || item.id || 0,
          name: item.name || "Sản phẩm không tên",
          price: item.price || 0,
          quantity: item.quantity || 0,
          image: item.image || item.images?.[0] || "",
        }));
      }

      return [];
    }

    // Nếu items là mảng
    if (Array.isArray(order.items)) {
      return order.items.map((item: any) => ({
        productId: item.productId || item.product_id || item.id || 0,
        name: item.name || "Sản phẩm không tên",
        price: item.price || 0,
        quantity: item.quantity || 0,
        image: item.image || item.images?.[0] || "",
      }));
    }

    return [];
  } catch (error) {
    console.error("Lỗi parse order items:", error);
    return [];
  }
};

const getUserName = (order: Order): string => {
  return (
    order.user?.name ||
    order.user_name ||
    order.customer_name ||
    "Khách vãng lai"
  );
};

const getCreatedDate = (order: Order): string => {
  const dateStr = order.createdAt || order.created_at;
  if (!dateStr) return "N/A";
  try {
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
};

const getPaymentMethod = (order: Order): string => {
  return order.payment_method || order.paymentMethod || "COD";
};

const getPaymentStatus = (order: Order): string => {
  return order.payment_status || order.paymentStatus || "pending";
};

const getShippingAddress = (order: Order): string => {
  return order.shipping_address || "Chưa có địa chỉ";
};

const getPhone = (order: Order): string => {
  return order.phone || "Chưa có SĐT";
};

function CategorySelect({
  value,
  onValueChange,
  categories,
  setCategories,
  placeholder = "Chọn danh mục",
}: {
  value: string;
  onValueChange: (v: string) => void;
  categories: { id: number | string; name: string }[];
  setCategories: React.Dispatch<
    React.SetStateAction<{ id: number | string; name: string }[]>
  >;
  placeholder?: string;
}) {
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    const name = (newName || "").trim();
    if (!name) return;

    try {
      setAdding(true);
      // Thử gọi API (nếu backend có endpoint thêm category)
      // Nếu backend trả về object category mới (có id), dùng nó; nếu không, fallback local
      let created: any = null;
      try {
        created = await apiPost("/api/categories", { name });
      } catch (err) {
        // nếu không có API, chúng ta tạo id tạm thời bằng timestamp
        created = { id: Date.now(), name };
      }

      // đảm bảo có id và name
      const normalized = {
        id: created.id ?? created._id ?? Date.now(),
        name: created.name ?? name,
      };
      setCategories((prev) => [...prev, normalized]);
      // chọn luôn category vừa thêm
      onValueChange(String(normalized.id));
      setNewName("");
    } catch (err) {
      console.error("Add category error:", err);
      toast({
        title: "Lỗi",
        description: "Không thể thêm danh mục",
        variant: "destructive",
      });
    } finally {
      setAdding(false);
    }
  };

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>

      <SelectContent className="z-[99999] bg-white/95 backdrop-blur-sm">
        {categories.map((c) => (
          <SelectItem key={String(c.id)} value={String(c.id)}>
            {c.name}
          </SelectItem>
        ))}

        {/* Phần thêm danh mục ở dưới cùng */}
        <div className="px-3 py-2 border-t mt-1 bg-white">
          <label className="text-xs text-gray-500 mb-1 block">
            Thêm danh mục mới
          </label>
          <div className="flex gap-2">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Tên danh mục..."
              className="flex-1"
            />
            <Button
              onClick={handleAdd}
              disabled={adding || newName.trim() === ""}
              size="sm"
              className="whitespace-nowrap"
            >
              {adding ? "Đang thêm..." : "Thêm"}
            </Button>
          </div>
        </div>
      </SelectContent>
    </Select>
  );
}

// ===== MAIN DASHBOARD COMPONENT =====
export default function Dashboard() {
  const { user } = useAuthStore();
  const [products, setProducts] = useState<Plant[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>(
    []
  );
  const [newCategoryName, setNewCategoryName] = useState("");
  const [openCategoryManager, setOpenCategoryManager] = useState(false);

  const [newPlant, setNewPlant] = useState<any>({
    name: "",
    price: "",
    category_id: undefined,
    description: "",
    careInstructions: "",
    images: [] as File[],
    featured: false,
    stock: 0,
  });

  // Check admin access
  if (!user || user.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  // Load data
  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);

        const [prods, ordsData, cats] = await Promise.all([
          apiGet<Plant[]>("/api/products"),
          apiGet<OrderResponse>("/api/orders"),
          apiGet<any[]>("/api/categories"),
        ]);

        setProducts(
          (prods || []).map((p: any) => ({
            ...p,
            images: p.images || (p.image ? [p.image] : []),
          }))
        );

        setOrders(ordsData?.orders || ordsData || []);

        // ✅ categories từ MySQL
        setCategories(cats || []);
      } catch (err: any) {
        toast({
          title: "Lỗi",
          description: err?.message || "Không thể tải dữ liệu",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, []);

  // ✅ TÍNH TOÁN ordersArray và totalRevenue
  const { ordersArray, validOrders, totalRevenue } = useMemo(() => {
    const arr = Array.isArray(orders) ? orders : [];

    // ✅ CHỈ LẤY ĐƠN HỢP LỆ
    const valid = arr.filter(
      (o) => o.status === "completed" || o.status === "paid"
    );

    const revenue = valid.reduce((sum, order) => {
      return sum + getTotalPrice(order);
    }, 0);

    return {
      ordersArray: arr,
      validOrders: valid,
      totalRevenue: revenue,
    };
  }, [orders]);

  // Reset form
  const resetNewPlant = () =>
    setNewPlant({
      name: "",
      price: "",
      category_id: undefined,
      description: "",
      careInstructions: "",
      images: [] as File[],
      featured: false,
      stock: 0,
    });

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    const name = (newPlant.name || "").trim();
    const price = Number(newPlant.price || 0);
    const stock = Number(newPlant.stock || 0);

    // Validation
    if (!name) {
      toast({
        title: "Lỗi",
        description: "Tên sản phẩm không được để trống!",
        variant: "destructive",
      });
      return;
    }

    if (price <= 0) {
      toast({
        title: "Lỗi",
        description: "Giá phải lớn hơn 0!",
        variant: "destructive",
      });
      return;
    }

    if (!newPlant.category_id) {
      toast({
        title: "Lỗi",
        description: "Vui lòng chọn danh mục!",
        variant: "destructive",
      });
      return;
    }

    if (stock < 0) {
      toast({
        title: "Lỗi",
        description: "Số lượng không được âm!",
        variant: "destructive",
      });
      return;
    }

    if (!newPlant.images || newPlant.images.length === 0) {
      toast({
        title: "Lỗi",
        description: "Vui lòng chọn ít nhất 1 ảnh!",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", String(price));
      formData.append("category_id", String(newPlant.category_id));
      formData.append("description", newPlant.description || "");
      formData.append("careInstructions", newPlant.careInstructions || "");
      formData.append("stock", String(stock));
      formData.append("featured", newPlant.featured ? "true" : "false");

      (newPlant.images as File[]).forEach((f: File) =>
        formData.append("images", f)
      );

      const created = await apiPost<any>("/api/products", formData);

      const createdNormalized: Plant = {
        ...created,
        images: created.images || (created.image ? [created.image] : []),
      };

      setProducts((prev) => [...prev, createdNormalized]);

      toast({
        title: "Thành công!",
        description: `"${created.name}" đã được thêm vào kho!`,
      });

      resetNewPlant();
    } catch (err: any) {
      toast({
        title: "Lỗi",
        description: err?.message || "Thêm sản phẩm thất bại",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;

    const res = await fetch("http://localhost:5000/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCategoryName }),
    });

    const data = await res.json();
    setCategories([...categories, data]);
    setNewCategoryName("");
  };

  const handleDeleteCategory = async (id: number) => {
    await fetch(`http://localhost:5000/api/categories/${id}`, {
      method: "DELETE",
    });

    setCategories(categories.filter((c) => c.id !== id));
  };

  const handleUpdateProduct = async (
    id: string | number,
    editingLocal: any
  ) => {
    if (editingLocal.newImages && editingLocal.newImages.length > 0) {
      // Update with new images
      const formData = new FormData();
      formData.append("name", editingLocal.name);
      formData.append("price", String(editingLocal.price));
      formData.append("category_id", String(editingLocal.category_id));
      formData.append("description", editingLocal.description || "");
      formData.append("careInstructions", editingLocal.careInstructions || "");
      formData.append("featured", editingLocal.featured ? "true" : "false");
      formData.append("stock", String(editingLocal.stock || 0));

      editingLocal.newImages.forEach((f: File) => formData.append("images", f));

      const updated = await apiPut<any>(`/api/products/${id}`, formData);
      const updatedNormalized: Plant = {
        ...updated,
        images: updated.images || (updated.image ? [updated.image] : []),
      };

      setProducts((prev) =>
        prev.map((p) => ((p._id || p.id) === id ? updatedNormalized : p))
      );

      toast({
        title: "Cập nhật thành công!",
        description: updated.name,
      });
    } else {
      // Update without new images
      const payload = {
        name: editingLocal.name,
        price: Number(editingLocal.price),
        category_id: editingLocal.category_id,
        description: editingLocal.description,
        careInstructions: editingLocal.careInstructions,
        featured: !!editingLocal.featured,
        stock: Number(editingLocal.stock || 0),
      };

      const updated = await apiPut<any>(`/api/products/${id}`, payload);
      const updatedNormalized: Plant = {
        ...updated,
        images: updated.images || (updated.image ? [updated.image] : []),
      };

      setProducts((prev) =>
        prev.map((p) => ((p._id || p.id) === id ? updatedNormalized : p))
      );

      toast({
        title: "Cập nhật thành công!",
        description: updated.name,
      });
    }
  };

  const handleDeleteProduct = async (id: string | number) => {
    await apiDelete(`/api/products/${id}`);
    setProducts((prev) => prev.filter((p) => (p._id || p.id) !== id));

    const deletedProduct = products.find((p) => (p._id || p.id) === id);
    toast({
      title: "Đã xóa!",
      description: `${deletedProduct?.name} đã bị xóa vĩnh viễn`,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* HEADER */}
        <div className="mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Admin Dashboard
            </h1>
            <p className="text-gray-600">Quản lý cửa hàng cây cảnh của bạn</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Doanh thu</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {totalRevenue.toLocaleString()}đ
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Đơn hàng</CardTitle>
              <Package className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orders.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Sản phẩm</CardTitle>
              <Leaf className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Khách hàng</CardTitle>
              <Users className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">156</div>
            </CardContent>
          </Card>
        </div>

        {/* ✅ BIỂU ĐỒ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <RevenueChart orders={validOrders} />
          <TopProductsChart orders={validOrders} products={products} />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="products" className="space-y-6">
          <TabsList>
            <TabsTrigger value="products">Sản phẩm</TabsTrigger>
            <TabsTrigger value="orders">Đơn hàng</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Form thêm sản phẩm */}
              <Card>
                <CardHeader>
                  <CardTitle>Thêm sản phẩm mới</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddProduct} className="space-y-4">
                    <div>
                      <Label>Tên *</Label>
                      <Input
                        value={newPlant.name}
                        onChange={(e) =>
                          setNewPlant({ ...newPlant, name: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div>
                      <Label>Giá *</Label>
                      <Input
                        type="number"
                        value={newPlant.price}
                        onChange={(e) =>
                          setNewPlant({
                            ...newPlant,
                            price: Number(e.target.value),
                          })
                        }
                        required
                        min="0"
                      />
                    </div>

                    <div>
                      <Label>Số lượng *</Label>
                      <Input
                        type="number"
                        value={newPlant.stock || ""}
                        onChange={(e) =>
                          setNewPlant({
                            ...newPlant,
                            stock: Number(e.target.value),
                          })
                        }
                        required
                        min="0"
                      />
                    </div>

                    <div>
                      <Label>Danh mục *</Label>

                      <div className="flex items-center gap-2">
                        <Select
                          value={
                            newPlant.category_id !== undefined
                              ? String(newPlant.category_id)
                              : ""
                          }
                          onValueChange={(v) =>
                            setNewPlant({
                              ...newPlant,
                              category_id: v === "" ? undefined : Number(v),
                            })
                          }
                        >
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Chọn danh mục" />
                          </SelectTrigger>

                          <SelectContent className="z-[99999] bg-white/95 backdrop-blur-sm">
                            {categories.length === 0 ? (
                              <div className="px-3 py-2 text-sm text-gray-500">
                                Chưa có danh mục
                              </div>
                            ) : (
                              categories.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>
                                  {c.name}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>

                        {/* NÚT QUẢN LÝ DANH MỤC NHỎ */}
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          onClick={() =>
                            setOpenCategoryManager(!openCategoryManager)
                          }
                          title="Quản lý danh mục"
                        >
                          ⚙
                        </Button>
                      </div>

                      {/* PANEL QUẢN LÝ GỌN NHẸ */}
                      {openCategoryManager && (
                        <div className="mt-2 border rounded p-2 bg-gray-50 space-y-2">
                          <div className="flex gap-2">
                            <Input
                              value={newCategoryName}
                              onChange={(e) =>
                                setNewCategoryName(e.target.value)
                              }
                              placeholder="Danh mục mới..."
                              className="h-8"
                            />
                            <Button
                              type="button"
                              size="sm"
                              onClick={handleAddCategory}
                            >
                              ➕
                            </Button>
                          </div>

                          <div className="max-h-32 overflow-y-auto space-y-1">
                            {categories.map((c) => (
                              <div
                                key={c.id}
                                className="flex justify-between items-center text-sm"
                              >
                                <span>{c.name}</span>
                                <button
                                  type="button"
                                  className="text-red-500 hover:text-red-700"
                                  onClick={() => handleDeleteCategory(c.id)}
                                >
                                  🗑
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <Label>Mô tả</Label>
                      <Textarea
                        value={newPlant.description}
                        onChange={(e) =>
                          setNewPlant({
                            ...newPlant,
                            description: e.target.value,
                          })
                        }
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label>Ảnh (chọn nhiều) *</Label>
                      <Input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) =>
                          setNewPlant({
                            ...newPlant,
                            images: [
                              ...newPlant.images,
                              ...Array.from(e.target.files || []),
                            ],
                          })
                        }
                        required
                      />
                      <div className="mt-2 flex gap-2 flex-wrap">
                        {(newPlant.images || [])
                          .slice(0, 6)
                          .map((f: File, i: number) => (
                            <div
                              key={i}
                              className="w-16 h-16 overflow-hidden rounded relative"
                            >
                              <img
                                src={URL.createObjectURL(f)}
                                alt={f.name}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = [...newPlant.images];
                                  updated.splice(i, 1);
                                  setNewPlant({ ...newPlant, images: updated });
                                }}
                                className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newPlant.featured}
                        onChange={(e) =>
                          setNewPlant({
                            ...newPlant,
                            featured: e.target.checked,
                          })
                        }
                        id="featured-new"
                      />
                      <Label htmlFor="featured-new">Nổi bật</Label>
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={loading}
                    >
                      {loading ? "Đang thêm..." : "Thêm sản phẩm"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Danh sách sản phẩm */}
              <div className="lg:col-span-2 space-y-4">
                {loading ? (
                  <p className="text-center py-8">Đang tải sản phẩm...</p>
                ) : products.length === 0 ? (
                  <p className="text-center py-8">Chưa có sản phẩm nào</p>
                ) : (
                  products.map((plant) => (
                    <ProductItem
                      key={plant.id}
                      plant={plant}
                      categories={categories}
                      onUpdate={handleUpdateProduct}
                      onDelete={handleDeleteProduct}
                    />
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="orders">
            <OrderManagement orders={orders} setOrders={setOrders} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
