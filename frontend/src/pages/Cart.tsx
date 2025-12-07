// src/pages/Cart.tsx
import { useEffect, useState } from "react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Separator } from "../components/ui/separator";
import { ShoppingCart, Minus, Plus, Trash2, ArrowLeft, Sparkles, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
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

export default function Cart() {
  const { items, updateQuantity, removeItem, clearCart, addItem } =
    useCartStore();
  const { token, user } = useAuthStore();

  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPrice, setTotalPrice] = useState(0);
  const [cartItemsMap, setCartItemsMap] = useState<Map<string, number>>(
    new Map()
  );

  useEffect(() => {
    const loadData = async () => {
      try {
        const productsData = await apiGet<any[]>("/api/products");
        const mappedPlants = productsData.map((p) => ({
          id: String(p._id || p.id),
          name: p.name,
          price: Number(p.price),
          category: String(p.category_id),
          image: p.images?.[0]
            ? getImageUrl(p.images[0])
            : "/images/Plant.jpg",
        }));
        setPlants(mappedPlants);

        if (token) {
          try {
            const cartData = await apiGet<any[]>("/api/cart");
            console.log("📦 Giỏ hàng từ server:", cartData);

            const map = new Map<string, number>();
            cartData.forEach((item) => {
              map.set(String(item.product_id), item.id);
            });
            setCartItemsMap(map);

            clearCart();

            cartData.forEach((cartItem) => {
              const productId = String(cartItem.product_id);
              const product = mappedPlants.find((p) => p.id === productId);

              if (product) {
                addItem(
                  {
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                  },
                  cartItem.quantity
                );
              } else {
                console.warn(
                  `⚠️ Không tìm thấy sản phẩm ${productId} trong danh sách`
                );
              }
            });

            console.log("✅ Đã sync giỏ hàng từ server thành công");
          } catch (err) {
            console.error("❌ Lỗi load giỏ hàng từ server:", err);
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
      const plant = plants.find((p) => p.id === item.id);
      return plant ? { ...plant, quantity: item.quantity } : null;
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
  const shipping = totalPrice > 50 ? 0 : 9.99;
  const finalTotal = totalPrice + tax + shipping;

  const handleUpdateQuantity = async (
    productId: string,
    newQuantity: number
  ) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }

    updateQuantity(productId, newQuantity);

    if (token) {
      const cartId = cartItemsMap.get(productId);
      if (cartId) {
        try {
          await apiPut(`/api/cart/${cartId}`, { quantity: newQuantity });
          console.log("✅ Cập nhật số lượng thành công");
        } catch (err) {
          console.error("❌ Lỗi cập nhật số lượng:", err);
        }
      }
    }
  };

  const handleRemoveItem = async (productId: string) => {
    removeItem(productId);

    if (token) {
      const cartId = cartItemsMap.get(productId);
      if (cartId) {
        try {
          await apiDelete(`/api/cart/${cartId}`);
          console.log("✅ Xóa sản phẩm thành công");
        } catch (err) {
          console.error("❌ Lỗi xóa sản phẩm:", err);
        }
      }
    }
  };

  const handleClearCart = async () => {
    if (!confirm("Bạn có chắc muốn xóa toàn bộ giỏ hàng?")) return;

    clearCart();

    if (token) {
      try {
        await apiDelete("/api/cart");
        console.log("✅ Xóa toàn bộ giỏ hàng thành công");
      } catch (err) {
        console.error("❌ Lỗi xóa giỏ hàng:", err);
      }
    }
  };

  const handleCheckout = async () => {
    if (!token) {
      alert("Vui lòng đăng nhập để thanh toán!");
      return;
    }

    const payload = {
      items: cartItems.map((p) => ({
        product: p.id,
        name: p.name,
        image: p.image,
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
      }

      alert("✅ Đặt hàng thành công! Cảm ơn bạn đã mua cây cảnh");
    } catch (e: any) {
      alert(e?.message || "❌ Đặt hàng thất bại, vui lòng thử lại");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F7F5F3] to-[#FDFCFB] animate-in fade-in duration-400">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="w-12 h-12 border-4 border-[#F7F5F3] border-t-[#2D5A27] rounded-full animate-spin mb-4"></div>
            <p className="text-xl text-gray-600 font-medium">Đang tải giỏ hàng...</p>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F7F5F3] to-[#FDFCFB] animate-in fade-in duration-500">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="w-36 h-36 flex items-center justify-center bg-gradient-to-br from-[#F7F5F3] to-[#FDFCFB] rounded-full text-[#2D5A27] mb-8 shadow-lg animate-in zoom-in duration-500 hover:animate-pulse">
              <ShoppingCart size={80} strokeWidth={1.5} />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4 animate-in slide-in-from-bottom-4 duration-500 delay-100">
              Giỏ hàng trống
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-md animate-in slide-in-from-bottom-4 duration-500 delay-200">
              Hãy khám phá bộ sưu tập cây cảnh tuyệt đẹp của chúng tôi
            </p>
            <Link to="/shop" className="animate-in slide-in-from-bottom-4 duration-500 delay-300">
              <Button className="bg-gradient-to-r from-[#2D5A27] to-[#3a7030] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 text-white px-8 py-6 text-lg rounded-xl flex items-center gap-3">
                <ShoppingBag size={20} />
                <span>Khám phá cửa hàng</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F5F3] to-[#FDFCFB] animate-in fade-in duration-400">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-10 animate-in slide-in-from-top-4 duration-500">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-gray-200 rounded-xl text-[#2D5A27] font-medium hover:bg-[#2D5A27] hover:text-white hover:border-[#2D5A27] hover:-translate-x-1 transition-all duration-300 mb-6"
          >
            <ArrowLeft size={20} />
            <span>Tiếp tục mua sắm</span>
          </Link>
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-bold text-gradient tracking-tight">
              Giỏ hàng của bạn
            </h1>
            <p className="flex items-center gap-2 text-gray-600">
              <Sparkles size={16} className="text-[#E8B4A0]" />
              <span>{items.reduce((s, i) => s + i.quantity, 0)} sản phẩm đang chờ bạn</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4 animate-in slide-in-from-left-8 duration-500">
            {cartItems.map((item, index) => (
              <div
                key={item.id}
                className="flex gap-6 bg-white rounded-2xl p-5 shadow-sm border border-[#2D5A27]/10 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 animate-in slide-in-from-bottom-4"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Image */}
                <div className="relative flex-shrink-0 w-32 h-32 rounded-xl overflow-hidden bg-[#F7F5F3] group">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-400 group-hover:scale-105"
                    loading="lazy"
                  />
                  {item.category && (
                    <span className="absolute top-2 left-2 px-3 py-1 bg-[#2D5A27]/95 text-white text-xs font-semibold rounded-md backdrop-blur-sm">
                      {item.category}
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <div className="flex-1 min-w-0">
                      <Link to={`/product/${item.id}`}>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2 hover:text-[#2D5A27] transition-colors duration-300">
                          {item.name}
                        </h3>
                      </Link>
                      {item.category && (
                        <p className="text-sm text-gray-600">{item.category}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="flex-shrink-0 w-9 h-9 flex items-center justify-center bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white hover:rotate-90 transition-all duration-300"
                      aria-label="Xóa sản phẩm"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="flex justify-between items-center gap-4 flex-wrap">
                    {/* Quantity */}
                    <div className="flex items-center gap-2 bg-[#F7F5F3] rounded-lg p-1">
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="w-8 h-8 flex items-center justify-center bg-white text-[#2D5A27] border border-gray-200 rounded-lg hover:bg-[#2D5A27] hover:text-white hover:border-[#2D5A27] hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
                        aria-label="Giảm số lượng"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="min-w-[2rem] text-center font-semibold text-gray-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center bg-white text-[#2D5A27] border border-gray-200 rounded-lg hover:bg-[#2D5A27] hover:text-white hover:border-[#2D5A27] hover:scale-105 transition-all duration-200"
                        aria-label="Tăng số lượng"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    {/* Price */}
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-sm text-gray-500 line-through">
                        {item.price.toLocaleString('vi-VN')}₫
                      </span>
                      <span className="text-xl font-bold text-[#2D5A27]">
                        {(item.price * item.quantity).toLocaleString('vi-VN')}₫
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:sticky lg:top-8 animate-in slide-in-from-right-8 duration-500">
            <Card className="bg-white rounded-2xl shadow-lg border border-[#2D5A27]/10 overflow-hidden">
              <CardHeader className="pb-4">
                <CardTitle className="text-2xl font-bold text-gray-900">
                  Tóm tắt đơn hàng
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">
                      Tạm tính ({items.reduce((s, i) => s + i.quantity, 0)} sản phẩm)
                    </span>
                    <span className="font-semibold text-gray-900">
                      {totalPrice.toLocaleString('vi-VN')}₫
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Thuế (8%)</span>
                    <span className="font-semibold text-gray-900">
                      {tax.toFixed(0)}₫
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Phí vận chuyển</span>
                    <span className="font-bold text-[#2D5A27]">
                      {shipping === 0 ? "Miễn phí" : `${shipping.toFixed(2)}$`}
                    </span>
                  </div>

                  {shipping > 0 && (
                    <p className="text-xs text-gray-500 italic">
                      Miễn phí vận chuyển cho đơn trên 50$
                    </p>
                  )}
                </div>

                <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-4"></div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-lg font-semibold text-gray-900">Tổng cộng</span>
                  <span className="text-2xl font-bold text-[#2D5A27]">
                    {finalTotal.toFixed(2)}$
                  </span>
                </div>

                <Button
                  onClick={handleCheckout}
                  className="w-full bg-gradient-to-r from-[#2D5A27] to-[#3a7030] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 text-white py-6 text-lg rounded-xl flex items-center justify-center gap-3 mt-6"
                >
                  <ShoppingBag size={20} />
                  <span>Tiến hành thanh toán</span>
                </Button>

                <div className="mt-6 pt-6 border-t border-gray-100">
                  <p className="text-xs text-gray-500 text-center mb-3">
                    Chúng tôi chấp nhận
                  </p>
                  <div className="flex justify-center gap-4">
                    {['💳', '🏦', '📱'].map((icon, i) => (
                      <div
                        key={i}
                        className="w-12 h-12 flex items-center justify-center bg-[#F7F5F3] rounded-xl text-2xl hover:bg-[#E8B4A0] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
                      >
                        {icon}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 mt-4 px-3 py-3 bg-[#2D5A27]/5 rounded-lg text-[#2D5A27] text-sm font-medium">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0">
                    <path d="M8 1L3 3V7C3 10.5 5.5 13.5 8 14.5C10.5 13.5 13 10.5 13 7V3L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M6 8L7.5 9.5L10 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span>Thanh toán an toàn & bảo mật</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}