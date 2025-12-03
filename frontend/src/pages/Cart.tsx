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
import { ShoppingCart, Minus, Plus, Trash2, ArrowLeft } from "lucide-react";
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
    useCartStore(); // ← THÊM addItem
  const { token, user } = useAuthStore();

  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPrice, setTotalPrice] = useState(0);
  const [cartItemsMap, setCartItemsMap] = useState<Map<string, number>>(
    new Map()
  );

  // ✅ CÁCH TỐT NHẤT - DÙNG addItem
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
            : "/placeholder-plant.jpg",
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

            // ✅ XÓA GIỎ HÀNG CŨ VÀ THÊM LẠI TỪ SERVER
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
                  cartItem.quantity // ← Số lượng từ server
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

  // Tạo mảng cartItems từ items + plants
  const cartItems = items
    .map((item) => {
      const plant = plants.find((p) => p.id === item.id);
      return plant ? { ...plant, quantity: item.quantity } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  // Tính tổng tiền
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

  // CẬP NHẬT SỐ LƯỢNG
  const handleUpdateQuantity = async (
    productId: string,
    newQuantity: number
  ) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }

    // Cập nhật local trước
    updateQuantity(productId, newQuantity);

    // Nếu đã đăng nhập → gọi API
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

  // XÓA SẢN PHẨM
  const handleRemoveItem = async (productId: string) => {
    // Xóa local trước
    removeItem(productId);

    // Nếu đã đăng nhập → gọi API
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

  // XÓA TOÀN BỘ GIỎ HÀNG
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

  // THANH TOÁN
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

  // LOADING
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Đang tải giỏ hàng...</p>
        </div>
      </div>
    );
  }

  // GIỎ HÀNG TRỐNG
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Giỏ hàng trống
          </h2>
          <p className="text-gray-600 mb-8">
            Bạn chưa thêm cây nào vào giỏ hàng cả.
          </p>
          <Link to="/shop">
            <Button className="bg-green-600 hover:bg-green-700">
              Tiếp tục mua sắm
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // GIỎ HÀNG CÓ SẢN PHẨM
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Tiếp tục mua sắm</span>
        </Link>

        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Giỏ hàng của bạn</h1>
          <Button
            variant="outline"
            onClick={handleClearCart}
            className="text-red-600 border-red-600 hover:bg-red-50"
          >
            Xóa toàn bộ giỏ hàng
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* DANH SÁCH SẢN PHẨM */}
          <div className="lg:col-span-2 space-y-6">
            {cartItems.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-6">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <Link
                        to={`/product/${item.id}`}
                        className="hover:text-green-600"
                      >
                        <h3 className="font-semibold text-lg">{item.name}</h3>
                      </Link>
                      <p className="text-gray-600 text-sm">{item.category}</p>
                      <p className="text-green-600 font-bold text-lg mt-1">
                        {item.price.toLocaleString()}đ
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() =>
                          handleUpdateQuantity(item.id, item.quantity - 1)
                        }
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-12 text-center font-medium">
                        {item.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() =>
                          handleUpdateQuantity(item.id, item.quantity + 1)
                        }
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-lg">
                        {(item.price * item.quantity).toLocaleString()}đ
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-red-600 hover:bg-red-50 mt-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* TỔNG TIỀN */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Tổng thanh toán</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>
                    Tạm tính ({items.reduce((s, i) => s + i.quantity, 0)} sản
                    phẩm)
                  </span>
                  <span>{totalPrice.toLocaleString()}đ</span>
                </div>
                <div className="flex justify-between">
                  <span>Thuế (8%)</span>
                  <span>{tax.toFixed(0)}đ</span>
                </div>
                <div className="flex justify-between">
                  <span>Phí vận chuyển</span>
                  <span>
                    {shipping === 0 ? "Miễn phí" : `${shipping.toFixed(2)}$`}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-gray-500">
                    Miễn phí vận chuyển cho đơn trên 50$
                  </p>
                )}

                <Separator />

                <div className="flex justify-between text-xl font-bold">
                  <span>Tổng cộng</span>
                  <span className="text-green-600">
                    {finalTotal.toFixed(2)}$
                  </span>
                </div>

                <Button
                  onClick={handleCheckout}
                  className="w-full bg-green-600 hover:bg-green-700 text-lg h-12"
                >
                  Thanh toán ngay
                </Button>

                <div className="text-center pt-4">
                  <Link
                    to="/shop"
                    className="text-green-600 hover:underline text-sm"
                  >
                    ← Tiếp tục mua sắm
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
