// frontend/src/pages/Cart.tsx - ĐÃ SỬA
import { useEffect, useState } from "react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { ShoppingCart, Minus, Plus, Trash2, ArrowLeft, CreditCard, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore, useCartStore } from "../lib/store";
import { apiGet, apiPost, apiPut, apiDelete, getImageUrl } from "../lib/utils";
import Header from "./Header";

interface Plant {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
}

// Interface cho item trong giỏ hàng từ API
interface CartItemFromAPI {
  id: number; // cart_id (ID của item trong bảng cart_items)
  product_id: number;
  quantity: number;
  name: string;
  price: number;
  images: string[];
  category_id: number;
}

export default function Cart() {
  const navigate = useNavigate();
  
  const { items, updateQuantity, removeItem, clearCart, addItem } = useCartStore();
  const { token, user } = useAuthStore();

  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPrice, setTotalPrice] = useState(0);
  const [cartItemsMap, setCartItemsMap] = useState<Map<number, number>>(new Map()); // Map: productId -> cartId
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const productsData = await apiGet<any[]>("/api/products");
        const mappedPlants = productsData.map((p) => ({
          id: String(p._id || p.id),
          name: p.name,
          price: Number(p.price),
          category: String(p.category_id),
          image: p.images?.[0] ? getImageUrl(p.images[0]) : "/images/Plant.jpg",
        }));
        setPlants(mappedPlants);

        if (token) {
          try {
            const cartData = await apiGet<CartItemFromAPI[]>("/api/cart");
            
            // Tạo map productId -> cartId
            const map = new Map<number, number>();
            cartData.forEach((item) => {
              map.set(item.product_id, item.id);
            });
            setCartItemsMap(map);

            // Đồng bộ với local store
            clearCart();
            cartData.forEach((cartItem) => {
              const productId = cartItem.product_id;
              const product = mappedPlants.find((p) => p.id === String(productId));
              if (product) {
                addItem({
                  productId: productId,
                  name: product.name,
                  price: product.price,
                  quantity: cartItem.quantity,
                  image: product.image,
                });
              }
            });
          } catch (err) {
            console.error("❌ Lỗi load giỏ hàng:", err);
          }
        }
      } catch (err) {
        console.error("❌ Lỗi tải dữ liệu:", err);
        setPlants([]);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [token]);

  const cartItems = items
    .map((item) => {
      const plant = plants.find((p) => p.id === String(item.productId));
      return plant ? { 
        ...plant, 
        quantity: item.quantity, 
        productId: item.productId,
        cartId: cartItemsMap.get(item.productId) // Lấy cartId từ map
      } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  useEffect(() => {
    const total = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    setTotalPrice(total);
  }, [cartItems]);

  const tax = totalPrice * 0.08;
  const shipping = totalPrice > 500000 ? 0 : 30000;
  const finalTotal = totalPrice + tax + shipping;

  const handleUpdateQuantity = async (productId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    
    // Cập nhật local store trước
    updateQuantity(productId, newQuantity);
    
    if (token) {
      const cartId = cartItemsMap.get(productId);
      if (cartId) {
        try {
          await apiPut(`/api/cart/${cartId}`, { quantity: newQuantity });
          console.log(`✅ Đã cập nhật cartId=${cartId} với quantity=${newQuantity}`);
        } catch (err) {
          console.error("❌ Lỗi cập nhật backend:", err);
          // Rollback local store nếu backend lỗi
          const currentItem = cartItems.find(item => item.productId === productId);
          if (currentItem) {
            updateQuantity(productId, currentItem.quantity);
          }
        }
      } else {
        console.error("❌ Không tìm thấy cartId cho productId:", productId);
      }
    }
  };

  const handleRemoveItem = async (productId: number) => {
    // Xóa khỏi local store
    removeItem(productId);
    
    if (token) {
      const cartId = cartItemsMap.get(productId);
      if (cartId) {
        try {
          await apiDelete(`/api/cart/${cartId}`);
          console.log(`✅ Đã xóa cartId=${cartId} khỏi backend`);
          
          // Cập nhật map sau khi xóa
          const newMap = new Map(cartItemsMap);
          newMap.delete(productId);
          setCartItemsMap(newMap);
        } catch (err) {
          console.error("❌ Lỗi xóa backend:", err);
          // Rollback local store nếu backend lỗi
          const product = plants.find(p => p.id === String(productId));
          if (product) {
            addItem({
              productId: productId,
              name: product.name,
              price: product.price,
              quantity: 1,
              image: product.image,
            });
          }
        }
      } else {
        console.error("❌ Không tìm thấy cartId cho productId:", productId);
      }
    }
  };

  // ===== THANH TOÁN VNPAY =====
  const handleVNPayPayment = async () => {
    if (!token) {
      alert("Vui lòng đăng nhập để thanh toán!");
      return;
    }

    setPaymentLoading(true);

    try {
      // 1. Tạo đơn hàng trước
      const orderPayload = {
        items: cartItems.map((p) => ({
          productId: p.productId,
          name: p.name,
          price: p.price,
          quantity: p.quantity,
        })),
        shippingAddress: {
          fullName: user?.name || "Khách lẻ",
          phone: "",
          address: "N/A",
          city: "",
        },
        paymentMethod: "VNPAY",
      };

      const orderResponse = await apiPost<{ orderId: number; totalPrice: number }>(
        "/api/orders",
        orderPayload
      );

      console.log("✅ Đã tạo đơn hàng:", orderResponse);

      // 2. Tạo link thanh toán VNPay
      const paymentResponse = await apiPost<{
        success: boolean;
        paymentUrl: string;
      }>("/api/payment/vnpay/create", {
        orderId: orderResponse.orderId,
        amount: Math.round(finalTotal),
        orderInfo: `Thanh toan don hang cay canh #${orderResponse.orderId}`,
        bankCode: "",
      });

      if (paymentResponse.success && paymentResponse.paymentUrl) {
        console.log("✅ Đã tạo link VNPay:", paymentResponse.paymentUrl);
        
        // Xóa giỏ hàng local
        clearCart();
        if (token) {
          await apiDelete("/api/cart");
          setCartItemsMap(new Map()); // Xóa map
        }

        // Chuyển hướng đến trang thanh toán VNPay
        window.location.href = paymentResponse.paymentUrl;
      } else {
        throw new Error("Không thể tạo link thanh toán VNPay");
      }
    } catch (e: any) {
      console.error("❌ Lỗi thanh toán VNPay:", e);
      alert(e?.message || "❌ Thanh toán thất bại, vui lòng thử lại");
    } finally {
      setPaymentLoading(false);
    }
  };

  // ===== THANH TOÁN COD =====
  const handleCODPayment = async () => {
    if (!token) {
      alert("Vui lòng đăng nhập để thanh toán!");
      return;
    }

    const payload = {
      items: cartItems.map((p) => ({
        productId: p.productId,
        name: p.name,
        price: p.price,
        quantity: p.quantity,
      })),
      shippingAddress: {
        fullName: user?.name || "Khách lẻ",
        phone: "",
        address: "N/A",
        city: "",
      },
      paymentMethod: "COD",
    };

    try {
      await apiPost("/api/orders", payload);
      clearCart();
      if (token) {
        await apiDelete("/api/cart");
        setCartItemsMap(new Map()); // Xóa map
      }
      alert("✅ Đặt hàng thành công! Cảm ơn bạn đã mua cây cảnh");
      navigate("/orders");
    } catch (e: any) {
      alert(e?.message || "❌ Đặt hàng thất bại, vui lòng thử lại");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F7F5F3] to-[#FDFCFB]">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="w-12 h-12 border-4 border-[#F7F5F3] border-t-[#2D5A27] rounded-full animate-spin mb-4"></div>
            <p className="text-xl text-gray-600">Đang tải giỏ hàng...</p>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F7F5F3] to-[#FDFCFB]">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <ShoppingCart size={80} className="text-[#2D5A27] mb-8" />
            <h2 className="text-3xl font-bold mb-4">Giỏ hàng trống</h2>
            <Link to="/shop">
              <Button className="bg-[#2D5A27] hover:bg-[#3a7030] text-white">
                Khám phá cửa hàng
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F5F3] to-[#FDFCFB]">
      <Header />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Link to="/shop" className="inline-flex items-center gap-2 mb-6 text-[#2D5A27]">
          <ArrowLeft size={20} />
          <span>Tiếp tục mua sắm</span>
        </Link>

        <h1 className="text-4xl font-bold mb-8 text-gradient">Giỏ hàng của bạn</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div key={item.productId} className="flex gap-6 bg-white rounded-2xl p-5 shadow-sm">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-32 h-32 object-cover rounded-xl"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2">{item.name}</h3>
                  <div className="flex items-center gap-2 mb-4">
                    <button
                      onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                      className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="min-w-[2rem] text-center font-medium">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                      className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <p className="text-xl font-bold text-[#2D5A27]">
                    {(item.price * item.quantity).toLocaleString("vi-VN")}₫
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {item.price.toLocaleString("vi-VN")}₫ / sản phẩm
                  </p>
                </div>
                <button 
                  onClick={() => handleRemoveItem(item.productId)}
                  className="hover:bg-red-50 p-2 rounded transition-colors self-start"
                >
                  <Trash2 size={20} className="text-red-600" />
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:sticky lg:top-8">
            <Card>
              <CardHeader>
                <CardTitle>Tóm tắt đơn hàng</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Tạm tính</span>
                    <span>{totalPrice.toLocaleString("vi-VN")}₫</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Thuế (8%)</span>
                    <span>{tax.toLocaleString("vi-VN")}₫</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Phí vận chuyển</span>
                    <span className={shipping === 0 ? "text-green-600 font-bold" : ""}>
                      {shipping === 0 ? "Miễn phí" : `${shipping.toLocaleString("vi-VN")}₫`}
                    </span>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between text-xl font-bold">
                    <span>Tổng cộng</span>
                    <span className="text-[#2D5A27]">
                      {finalTotal.toLocaleString("vi-VN")}₫
                    </span>
                  </div>
                </div>

                {/* Nút thanh toán VNPay */}
                <Button
                  onClick={handleVNPayPayment}
                  disabled={paymentLoading}
                  className="w-full bg-gradient-to-r from-[#0066CC] to-[#0052A3] hover:from-[#0052A3] hover:to-[#003d7a] text-white py-6 text-lg"
                >
                  {paymentLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      <CreditCard size={20} className="mr-2" />
                      Thanh toán VNPay
                    </>
                  )}
                </Button>

                {/* Nút thanh toán COD */}
                <Button
                  onClick={handleCODPayment}
                  variant="outline"
                  className="w-full py-6 text-lg"
                >
                  <ShoppingBag size={20} className="mr-2" />
                  Thanh toán khi nhận hàng (COD)
                </Button>

                <div className="text-center text-sm text-gray-500 mt-4">
                  🔒 Thanh toán an toàn & bảo mật
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}