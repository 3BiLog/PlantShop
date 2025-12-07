// frontend/src/pages/PaymentResult.tsx
import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { CheckCircle, XCircle, Loader2, Home, ShoppingBag } from "lucide-react";
import Header from "./Header";
import { apiGet } from "../lib/utils";

export default function PaymentResult() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [status, setStatus] = useState<"loading" | "success" | "failed">("loading");
  const [message, setMessage] = useState("");
  const [orderData, setOrderData] = useState<any>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        // Lấy tất cả params từ VNPay
        const params: any = {};
        searchParams.forEach((value, key) => {
          params[key] = value;
        });

        console.log("📥 VNPay return params:", params);

        // Gọi API backend để verify
        const queryString = searchParams.toString();
        const response = await apiGet<any>(`/api/payment/vnpay/return?${queryString}`);

        console.log("✅ Verify response:", response);

        if (response.success) {
          setStatus("success");
          setMessage("Thanh toán thành công! Cảm ơn bạn đã mua hàng.");
          setOrderData({
            orderId: response.orderId,
            transactionNo: response.transactionNo,
            amount: params.vnp_Amount ? Number(params.vnp_Amount) / 100 : 0,
            bankCode: params.vnp_BankCode,
            cardType: params.vnp_CardType,
          });
        } else {
          setStatus("failed");
          setMessage(response.message || "Thanh toán thất bại hoặc đã bị hủy.");
        }
      } catch (error: any) {
        console.error("❌ Lỗi verify payment:", error);
        setStatus("failed");
        setMessage("Có lỗi xảy ra khi xác thực thanh toán.");
      }
    };

    verifyPayment();
  }, [searchParams]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F7F5F3] to-[#FDFCFB]">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-20">
          <Card className="text-center p-12">
            <Loader2 className="w-16 h-16 mx-auto mb-6 text-[#2D5A27] animate-spin" />
            <h2 className="text-2xl font-bold mb-4">Đang xác thực thanh toán...</h2>
            <p className="text-gray-600">Vui lòng đợi trong giây lát</p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F5F3] to-[#FDFCFB]">
      <Header />
      <div className="max-w-2xl mx-auto px-4 py-20">
        <Card className="text-center p-12 shadow-lg">
          <CardContent>
            {status === "success" ? (
              <>
                <div className="w-24 h-24 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center animate-in zoom-in duration-500">
                  <CheckCircle className="w-16 h-16 text-green-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Thanh toán thành công! 🎉
                </h2>
                <p className="text-lg text-gray-600 mb-8">{message}</p>
                
                <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
                  <h3 className="font-semibold text-lg mb-4">Thông tin đơn hàng</h3>
                  <div className="space-y-3 text-sm">
                    {orderData?.orderId && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Mã đơn hàng:</span>
                        <span className="font-semibold">#{orderData.orderId}</span>
                      </div>
                    )}
                    {orderData?.transactionNo && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Mã giao dịch VNPay:</span>
                        <span className="font-semibold">{orderData.transactionNo}</span>
                      </div>
                    )}
                    {orderData?.amount && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Số tiền:</span>
                        <span className="font-semibold text-green-600">
                          {Number(orderData.amount).toLocaleString("vi-VN")}₫
                        </span>
                      </div>
                    )}
                    {orderData?.bankCode && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Ngân hàng:</span>
                        <span className="font-semibold">{orderData.bankCode}</span>
                      </div>
                    )}
                    {orderData?.cardType && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Loại thẻ:</span>
                        <span className="font-semibold">{orderData.cardType}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/orders">
                    <Button className="bg-[#2D5A27] hover:bg-[#3a7030] px-8 py-6 text-lg">
                      <ShoppingBag className="mr-2" size={20} />
                      Xem đơn hàng
                    </Button>
                  </Link>
                  <Link to="/">
                    <Button variant="outline" className="px-8 py-6 text-lg">
                      <Home className="mr-2" size={20} />
                      Về trang chủ
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="w-24 h-24 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center animate-in zoom-in duration-500">
                  <XCircle className="w-16 h-16 text-red-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Thanh toán không thành công
                </h2>
                <p className="text-lg text-gray-600 mb-8">{message}</p>
                
                <div className="bg-gray-50 rounded-lg p-6 mb-8">
                  <p className="text-sm text-gray-600">
                    Đơn hàng của bạn vẫn được lưu. Bạn có thể thử thanh toán lại hoặc chọn phương thức thanh toán khác.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/cart">
                    <Button className="bg-[#2D5A27] hover:bg-[#3a7030] px-8 py-6 text-lg">
                      <ShoppingBag className="mr-2" size={20} />
                      Thử lại
                    </Button>
                  </Link>
                  <Link to="/">
                    <Button variant="outline" className="px-8 py-6 text-lg">
                      <Home className="mr-2" size={20} />
                      Về trang chủ
                    </Button>
                  </Link>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Nếu có vấn đề, vui lòng liên hệ{" "}
            <a href="mailto:support@plantshop.com" className="text-[#2D5A27] hover:underline">
              support@plantshop.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}