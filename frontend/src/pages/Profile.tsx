import { useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import { Separator } from "../components/ui/separator";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShoppingBag,
  Heart,
  Settings,
  LogOut,
  Edit2,
  Save,
  X,
  Package,
  Clock,
  CheckCircle,
  Truck,
} from "lucide-react";
import { useAuthStore } from "../lib/store";
import { useNavigate } from "react-router-dom";

import { apiGet, apiPut } from "../lib/utils";
import Header from "./Header";

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  [key: string]: any;
}
// ===== INTERFACES =====
interface Order {
  id: string;
  date: string;
  total: number;
  status: string;
  items: number;
}

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}

interface PasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// Define specific response interfaces
interface ProfileUpdateResponse extends ApiResponse {
  user?: {
    id: number;
    name: string;
    email: string;
    phone?: string;
    address?: string;
    city?: string;
    role: string;
  };
}

interface PasswordChangeResponse extends ApiResponse {
  // Only success and message
}

interface ProfileGetResponse extends ApiResponse {
  profile: {
    id: number;
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    role: string;
    joinedDate: string;
  };
}

interface OrderGetResponse extends ApiResponse {
  orders?: any[];
  data?: any[];
}

export default function Profile() {
  const { user, token, logout, updateUser } = useAuthStore();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  // ===== ORDER DETAIL MODAL =====
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [loadingOrderDetail, setLoadingOrderDetail] = useState(false);

  const [profileData, setProfileData] = useState<ProfileData>({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
  });

  const [passwordData, setPasswordData] = useState<PasswordData>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // Load profile và orders
  useEffect(() => {
    console.log("🔄 Profile useEffect running");

    if (!user) {
      navigate("/login");
      return;
    }

    let isMounted = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    const loadData = async () => {
      try {
        // Thêm delay nhỏ để tránh race condition
        await new Promise((resolve) => setTimeout(resolve, 100));

        if (!isMounted) return;

        if (!token) {
          console.log("⚠️ Token is missing, skipping API call");
          return;
        }

        // Load profile data
        try {
          console.log("📞 Calling /api/profile...");
          const profileResponse = await apiGet<ProfileGetResponse>(
            "/api/profile"
          );

          if (isMounted && profileResponse.success && profileResponse.profile) {
            const { name, email, phone, address, city } =
              profileResponse.profile;
            setProfileData({
              name: name || "",
              email: email || "",
              phone: phone || "",
              address: address || "",
              city: city || "",
            });
          }
        } catch (profileErr) {
          console.error("❌ Failed to load profile:", profileErr);
          // Fallback to user data from store
          setProfileData({
            name: user?.name || "",
            email: user?.email || "",
            phone: "",
            address: "",
            city: "",
          });
        }

        // Load orders
        console.log("📞 Calling /api/orders/mine...");
        const ordersResponse = await apiGet<OrderGetResponse>(
          "/api/orders/mine"
        );

        if (!isMounted) return;

        console.log("✅ Orders API response:", ordersResponse);

        let ordersArray: any[] = [];

        if (Array.isArray(ordersResponse)) {
          ordersArray = ordersResponse;
        } else if (ordersResponse && Array.isArray(ordersResponse.orders)) {
          ordersArray = ordersResponse.orders;
        } else if (
          ordersResponse &&
          ordersResponse.success &&
          Array.isArray(ordersResponse.orders)
        ) {
          ordersArray = ordersResponse.orders;
        } else if (
          ordersResponse &&
          ordersResponse.data &&
          Array.isArray(ordersResponse.data)
        ) {
          ordersArray = ordersResponse.data;
        }

        console.log("📦 Parsed orders array:", ordersArray);

        if (!Array.isArray(ordersArray)) {
          console.warn("⚠️ Orders data is not an array:", ordersArray);
          ordersArray = [];
        }

        const mappedOrders: Order[] = ordersArray.map((o: any) => ({
          id: String(o._id || o.id || o.order_id || ""),
          date: o.created_at || o.createdAt || new Date().toISOString(),
          total: o.total_price || o.totalPrice || o.totalAmount || 0,
          status: o.status || "pending",
          items: Array.isArray(o.items) ? o.items.length : 0,
        }));

        if (isMounted) {
          setOrders(mappedOrders);
        }
      } catch (err: any) {
        if (!isMounted) return;

        console.error("❌ Failed to load data:", err);
        setOrders([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Gọi loadData với delay
    timeoutId = setTimeout(loadData, 50);

    // Cleanup function
    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [user, token, navigate]);

  const handleSaveProfile = async () => {
    if (!token) {
      alert("Vui lòng đăng nhập để cập nhật thông tin");
      return;
    }

    // Validate
    if (!profileData.name.trim()) {
      alert("Vui lòng nhập họ và tên");
      return;
    }

    if (
      profileData.phone &&
      !/^(0|\+84)(3[2-9]|5[6|8|9]|7[0|6-9]|8[1-6|8-9]|9[0-9])[0-9]{7}$/.test(
        profileData.phone
      )
    ) {
      alert("Số điện thoại không hợp lệ");
      return;
    }

    setLoadingProfile(true);

    try {
      const response = await apiPut<ProfileUpdateResponse>("/api/profile", {
        name: profileData.name.trim(),
        phone: profileData.phone.trim() || null,
        address: profileData.address.trim() || null,
        city: profileData.city.trim() || null,
      });

      if (response.success) {
        // Cập nhật thông tin user trong store
        updateUser({
          name: profileData.name.trim(),
          email: user?.email || "",
          role: user?.role || "user",
        });

        alert("✅ Cập nhật thông tin thành công!");
        setIsEditing(false);
      } else {
        alert(response.message || "Cập nhật thất bại");
      }
    } catch (error: any) {
      console.error("Lỗi cập nhật profile:", error);
      alert(error?.message || "❌ Có lỗi xảy ra, vui lòng thử lại");
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!token) {
      alert("Vui lòng đăng nhập để đổi mật khẩu");
      return;
    }

    // Validate
    if (!passwordData.currentPassword) {
      alert("Vui lòng nhập mật khẩu hiện tại");
      return;
    }

    if (!passwordData.newPassword) {
      alert("Vui lòng nhập mật khẩu mới");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      alert("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Mật khẩu mới và xác nhận mật khẩu không khớp");
      return;
    }

    if (passwordData.newPassword === passwordData.currentPassword) {
      alert("Mật khẩu mới không được trùng với mật khẩu cũ");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await apiPut<PasswordChangeResponse>(
        "/api/profile/password",
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
          confirmPassword: passwordData.confirmPassword,
        }
      );

      if (response.success) {
        alert("✅ Đổi mật khẩu thành công!");

        // Reset form
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        alert(response.message || "Đổi mật khẩu thất bại");
      }
    } catch (error: any) {
      console.error("Lỗi đổi mật khẩu:", error);
      alert(error?.message || "❌ Có lỗi xảy ra, vui lòng thử lại");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };
  const handleViewOrderDetail = async (orderId: string) => {
    setLoadingOrderDetail(true);
    try {
      const res = await apiGet(`/api/orders/${orderId}`);

      if (res.success) {
        setSelectedOrder(res.order);
      } else {
        alert(res.message || "Không tải được chi tiết đơn hàng");
      }
    } catch (err) {
      console.error("❌ Lỗi load chi tiết đơn:", err);
      alert("Không thể tải chi tiết đơn hàng");
    } finally {
      setLoadingOrderDetail(false);
    }
  };

  const getStatusConfig = (status: string) => {
    const statusMap: Record<string, any> = {
      pending: {
        icon: Clock,
        label: "Chờ xử lý",
        color: "text-yellow-600",
        bgColor: "bg-yellow-50",
        borderColor: "border-yellow-200",
      },
      processing: {
        icon: Package,
        label: "Đang xử lý",
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
      },
      shipped: {
        icon: Truck,
        label: "Đang giao",
        color: "text-purple-600",
        bgColor: "bg-purple-50",
        borderColor: "border-purple-200",
      },
      delivered: {
        icon: CheckCircle,
        label: "Đã giao",
        color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
      },
      confirmed: {
        icon: Package,
        label: "Đã xác nhận",
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
      },
      shipping: {
        icon: Truck,
        label: "Đang giao",
        color: "text-purple-600",
        bgColor: "bg-purple-50",
        borderColor: "border-purple-200",
      },
      completed: {
        icon: CheckCircle,
        label: "Hoàn thành",
        color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
      },
      canceled: {
        icon: X,
        label: "Đã hủy",
        color: "text-red-600",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
      },
    };

    return (
      statusMap[status.toLowerCase()] || {
        icon: Package,
        label: status.charAt(0).toUpperCase() + status.slice(1),
        color: "text-gray-600",
        bgColor: "bg-gray-50",
        borderColor: "border-gray-200",
      }
    );
  };

  const stats = [
    {
      icon: ShoppingBag,
      label: "Đơn hàng",
      value: orders.length,
      color: "text-[#2D5A27]",
      bgColor: "bg-[#2D5A27]/10",
    },
    {
      icon: Package,
      label: "Đang xử lý",
      value: orders.filter(
        (o) =>
          o.status === "processing" ||
          o.status === "confirmed" ||
          o.status === "pending"
      ).length,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      icon: CheckCircle,
      label: "Hoàn thành",
      value: orders.filter(
        (o) =>
          o.status === "delivered" ||
          o.status === "completed" ||
          o.status === "shipped"
      ).length,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      icon: Heart,
      label: "Yêu thích",
      value: 0,
      color: "text-[#E8B4A0]",
      bgColor: "bg-[#E8B4A0]/10",
    },
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F7F5F3] to-[#FDFCFB]">
        <Header />
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Vui lòng đăng nhập
            </h2>
            <p className="text-gray-600 mb-6">
              Bạn cần đăng nhập để xem trang cá nhân
            </p>
            <Button
              onClick={() => navigate("/login")}
              className="bg-gradient-to-r from-[#2D5A27] to-[#3a7030]"
            >
              Đăng nhập ngay
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F5F3] to-[#FDFCFB] animate-in fade-in duration-400">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12 animate-in slide-in-from-top-4 duration-500">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-gradient-to-br from-[#2D5A27] to-[#3a7030] rounded-2xl flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  {user?.name || "Người dùng"}
                </h1>
                <p className="text-gray-600 flex items-center gap-2">
                  <Mail size={16} />
                  {user?.email}
                </p>
                <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-[#2D5A27]/10 text-[#2D5A27] rounded-full text-sm font-medium">
                  <span className="w-2 h-2 bg-[#2D5A27] rounded-full animate-pulse"></span>
                  {user?.role === "admin" ? "Quản trị viên" : "Khách hàng"}
                </div>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-all duration-300"
            >
              <LogOut size={18} className="mr-2" />
              Đăng xuất
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card
                key={index}
                className="border border-[#2D5A27]/10 hover:border-[#2D5A27]/30 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-in slide-in-from-bottom-4"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-6 text-center">
                  <div
                    className={`w-14 h-14 ${stat.bgColor} rounded-2xl flex items-center justify-center mx-auto mb-3`}
                  >
                    <Icon className={stat.color} size={28} strokeWidth={1.5} />
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Tabs */}
        <Tabs
          defaultValue="profile"
          className="animate-in slide-in-from-bottom-4 duration-500"
        >
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 bg-white border border-[#2D5A27]/10 p-1 rounded-xl shadow-sm">
            <TabsTrigger
              value="profile"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#2D5A27] data-[state=active]:to-[#3a7030] data-[state=active]:text-white rounded-lg transition-all duration-300"
            >
              <User size={18} className="mr-2" />
              Thông tin
            </TabsTrigger>
            <TabsTrigger
              value="orders"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#2D5A27] data-[state=active]:to-[#3a7030] data-[state=active]:text-white rounded-lg transition-all duration-300"
            >
              <ShoppingBag size={18} className="mr-2" />
              Đơn hàng
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#2D5A27] data-[state=active]:to-[#3a7030] data-[state=active]:text-white rounded-lg transition-all duration-300"
            >
              <Settings size={18} className="mr-2" />
              Cài đặt
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="mt-6">
            <Card className="border border-[#2D5A27]/10 shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-2xl font-bold text-gray-900">
                  Thông tin cá nhân
                </CardTitle>
                {!isEditing ? (
                  <Button
                    onClick={() => setIsEditing(true)}
                    variant="outline"
                    className="border-[#2D5A27] text-[#2D5A27] hover:bg-[#2D5A27] hover:text-white transition-all duration-300"
                  >
                    <Edit2 size={16} className="mr-2" />
                    Chỉnh sửa
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSaveProfile}
                      disabled={loadingProfile}
                      className="bg-gradient-to-r from-[#2D5A27] to-[#3a7030] hover:shadow-lg transition-all duration-300 disabled:opacity-70"
                    >
                      {loadingProfile ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                          Đang lưu...
                        </>
                      ) : (
                        <>
                          <Save size={16} className="mr-2" />
                          Lưu
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={() => setIsEditing(false)}
                      variant="outline"
                      className="border-gray-300 hover:bg-gray-50"
                    >
                      <X size={16} className="mr-2" />
                      Hủy
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <User size={16} className="text-[#2D5A27]" />
                      Họ và tên
                    </label>
                    <Input
                      value={profileData.name}
                      onChange={(e) =>
                        setProfileData({ ...profileData, name: e.target.value })
                      }
                      disabled={!isEditing}
                      className="border-gray-200 focus:border-[#2D5A27] focus:ring-[#2D5A27] disabled:bg-gray-50 transition-colors duration-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Mail size={16} className="text-[#2D5A27]" />
                      Email
                    </label>
                    <Input
                      type="email"
                      value={profileData.email}
                      disabled
                      className="border-gray-200 bg-gray-50 cursor-not-allowed"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Phone size={16} className="text-[#2D5A27]" />
                      Số điện thoại
                    </label>
                    <Input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          phone: e.target.value,
                        })
                      }
                      disabled={!isEditing}
                      placeholder="0123 456 789"
                      className="border-gray-200 focus:border-[#2D5A27] focus:ring-[#2D5A27] disabled:bg-gray-50 transition-colors duration-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <MapPin size={16} className="text-[#2D5A27]" />
                      Thành phố
                    </label>
                    <Input
                      value={profileData.city}
                      onChange={(e) =>
                        setProfileData({ ...profileData, city: e.target.value })
                      }
                      disabled={!isEditing}
                      placeholder="TP. Hồ Chí Minh"
                      className="border-gray-200 focus:border-[#2D5A27] focus:ring-[#2D5A27] disabled:bg-gray-50 transition-colors duration-300"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <MapPin size={16} className="text-[#2D5A27]" />
                    Địa chỉ
                  </label>
                  <Input
                    value={profileData.address}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        address: e.target.value,
                      })
                    }
                    disabled={!isEditing}
                    placeholder="123 Đường ABC, Quận XYZ"
                    className="border-gray-200 focus:border-[#2D5A27] focus:ring-[#2D5A27] disabled:bg-gray-50 transition-colors duration-300"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="mt-6">
            <Card className="border border-[#2D5A27]/10 shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-gray-900">
                  Lịch sử đơn hàng
                </CardTitle>
                {user?.role === "admin" && (
                  <p className="text-sm text-gray-600">
                    Đơn hàng của bạn • Để xem tất cả đơn hàng, hãy vào{" "}
                    <a
                      href="/admin/dashboard"
                      className="text-[#2D5A27] font-medium hover:underline"
                    >
                      Dashboard
                    </a>
                  </p>
                )}
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="w-12 h-12 border-4 border-[#F7F5F3] border-t-[#2D5A27] rounded-full animate-spin"></div>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBag
                      size={64}
                      className="mx-auto text-gray-300 mb-4"
                    />
                    <p className="text-gray-600 text-lg mb-4">
                      Bạn chưa có đơn hàng nào
                    </p>
                    <Button
                      onClick={() => navigate("/shop")}
                      className="bg-gradient-to-r from-[#2D5A27] to-[#3a7030] hover:shadow-lg transition-all duration-300"
                    >
                      Mua sắm ngay
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order, index) => {
                      const statusConfig = getStatusConfig(order.status);
                      const StatusIcon = statusConfig.icon;

                      return (
                        <div
                          key={order.id}
                          className="p-6 border border-gray-200 rounded-xl hover:border-[#2D5A27]/30 hover:shadow-md transition-all duration-300 animate-in slide-in-from-bottom-4"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="font-semibold text-gray-900 text-lg">
                                  Đơn hàng #{order.id.slice(-8)}
                                </h3>
                                <span
                                  className={`inline-flex items-center gap-1.5 px-3 py-1 ${statusConfig.bgColor} ${statusConfig.color} rounded-full text-sm font-medium border ${statusConfig.borderColor}`}
                                >
                                  <StatusIcon size={14} />
                                  {statusConfig.label}
                                </span>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <span className="flex items-center gap-1">
                                  <Calendar size={14} />
                                  {new Date(order.date).toLocaleDateString(
                                    "vi-VN"
                                  )}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Package size={14} />
                                  {order.items} sản phẩm
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <p className="text-sm text-gray-600 mb-1">
                                  Tổng tiền
                                </p>
                                <p className="text-2xl font-bold text-[#2D5A27]">
                                  {order.total.toLocaleString("vi-VN")}₫
                                </p>
                              </div>
                              <Button
                                variant="outline"
                                onClick={() => handleViewOrderDetail(order.id)}
                                className="border-[#2D5A27] text-[#2D5A27] hover:bg-[#2D5A27] hover:text-white transition-all duration-300"
                              >
                                Chi tiết
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="mt-6">
            <Card className="border border-[#2D5A27]/10 shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-gray-900">
                  Cài đặt tài khoản
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 text-lg">
                    Đổi mật khẩu
                  </h3>
                  <div className="space-y-4">
                    <Input
                      type="password"
                      placeholder="Mật khẩu hiện tại"
                      value={passwordData.currentPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          currentPassword: e.target.value,
                        })
                      }
                      className="border-gray-200 focus:border-[#2D5A27] focus:ring-[#2D5A27]"
                    />
                    <Input
                      type="password"
                      placeholder="Mật khẩu mới"
                      value={passwordData.newPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          newPassword: e.target.value,
                        })
                      }
                      className="border-gray-200 focus:border-[#2D5A27] focus:ring-[#2D5A27]"
                    />
                    <Input
                      type="password"
                      placeholder="Xác nhận mật khẩu mới"
                      value={passwordData.confirmPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          confirmPassword: e.target.value,
                        })
                      }
                      className="border-gray-200 focus:border-[#2D5A27] focus:ring-[#2D5A27]"
                    />
                    <Button
                      onClick={handleChangePassword}
                      disabled={changingPassword}
                      className="bg-gradient-to-r from-[#2D5A27] to-[#3a7030] hover:shadow-lg transition-all duration-300 disabled:opacity-70"
                    >
                      {changingPassword ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                          Đang xử lý...
                        </>
                      ) : (
                        "Cập nhật mật khẩu"
                      )}
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 text-lg">
                    Thông báo
                  </h3>
                  <div className="space-y-3">
                    {[
                      "Nhận email về đơn hàng mới",
                      "Nhận thông báo khuyến mãi",
                      "Nhận tin tức về sản phẩm mới",
                    ].map((item, index) => (
                      <label
                        key={index}
                        className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-300 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          defaultChecked
                          className="w-5 h-5 text-[#2D5A27] border-gray-300 rounded focus:ring-[#2D5A27]"
                        />
                        <span className="text-gray-700">{item}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">
                Chi tiết đơn hàng #{selectedOrder.id}
              </h2>
              <Button variant="ghost" onClick={() => setSelectedOrder(null)}>
                ✕
              </Button>
            </div>

            {loadingOrderDetail ? (
              <div className="text-center py-10">Đang tải...</div>
            ) : (
              <>
                <div className="space-y-2 mb-6 text-sm">
                  <p>
                    <b>Khách hàng:</b> {selectedOrder.customer_name}
                  </p>
                  <p>
                    <b>SĐT:</b> {selectedOrder.phone}
                  </p>
                  <p>
                    <b>Địa chỉ:</b> {selectedOrder.shipping_address}
                  </p>
                  <p>
                    <b>Thanh toán:</b> {selectedOrder.payment_method}
                  </p>
                  <p>
                    <b>Trạng thái:</b> {selectedOrder.status}
                  </p>
                </div>

                <Separator />

                <div className="space-y-4 mt-4">
                  {selectedOrder.items?.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center border-b pb-2"
                    >
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-500">
                          {item.quantity} × {item.price.toLocaleString("vi-VN")}
                          ₫
                        </p>
                      </div>
                      <div className="font-semibold">
                        {(item.quantity * item.price).toLocaleString("vi-VN")}₫
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                <div className="text-right text-2xl font-bold text-[#2D5A27]">
                  Tổng tiền: {selectedOrder.total_price.toLocaleString("vi-VN")}
                  ₫
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
