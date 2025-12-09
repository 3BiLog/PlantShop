import React, { useState } from "react";
import { Eye, Filter, CheckCircle, Truck, PackageIcon, Clock } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../components/ui/card";
import { Badge } from "../../../../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../../components/ui/select";
import { Label } from "../../../../components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../../../components/ui/dialog";
import { toast } from "../../../../components/ui/use-toast";
import { Order } from "../../types/dashboard.types"; // ĐÃ SỬA
import { apiPut } from "../../../../lib/utils"; // ĐÃ SỬA
import { 
  STATUS_MAP, 
  PAYMENT_STATUS_MAP 
} from "../../utils/constants"; // ĐÃ SỬA
import { 
  getOrderId, 
  getTotalPrice, 
  getOrderItems, 
  getUserName, 
  getCreatedDate, 
  getPaymentMethod, 
  getPaymentStatus, 
  getShippingAddress, 
  getPhone,
  calculateOrderStats 
} from "../../utils/orderHelpers"; // ĐÃ SỬA

interface OrderManagementProps {
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
}

export function OrderManagement({ orders, setOrders }: OrderManagementProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(false);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      setLoading(true);
      await apiPut(`/api/orders/${orderId}`, { status: newStatus });
      
      setOrders(prev => prev.map(o => 
        getOrderId(o) === orderId ? { ...o, status: newStatus } : o
      ));
      
      toast({
        title: "Cập nhật thành công!",
        description: `Đơn hàng #${orderId.slice(-6)} đã chuyển sang ${STATUS_MAP[newStatus]?.label}`,
      });
      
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

  const filteredOrders = statusFilter === "all" 
    ? orders 
    : orders.filter(o => o.status === statusFilter);

  const stats = calculateOrderStats(orders);

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: "Tổng đơn", value: stats.total, onClick: () => setStatusFilter("all"), color: "" },
          { label: "Chờ xác nhận", value: stats.pending, onClick: () => setStatusFilter("pending"), color: "text-yellow-600" },
          { label: "Đã xác nhận", value: stats.confirmed, onClick: () => setStatusFilter("confirmed"), color: "text-blue-600" },
          { label: "Đang giao", value: stats.shipping, onClick: () => setStatusFilter("shipping"), color: "text-purple-600" },
          { label: "Hoàn thành", value: stats.completed, onClick: () => setStatusFilter("completed"), color: "text-green-600" },
        ].map((stat, index) => (
          <Card 
            key={index} 
            className="hover:shadow-md transition-shadow cursor-pointer" 
            onClick={stat.onClick}
          >
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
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
                      <div className={`p-3 rounded-full ${STATUS_MAP[order.status]?.color || "bg-gray-100"}`}>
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
                          <Badge className={PAYMENT_STATUS_MAP[getPaymentStatus(order)]?.color}>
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
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chi tiết đơn hàng #{selectedOrder ? getOrderId(selectedOrder).slice(-6) : ""}</DialogTitle>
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
                  <p className="font-semibold">{getCreatedDate(selectedOrder)}</p>
                </div>
                <div>
                  <Label className="text-gray-600">Phương thức thanh toán</Label>
                  <p className="font-semibold">{getPaymentMethod(selectedOrder)}</p>
                </div>
                <div>
                  <Label className="text-gray-600">Trạng thái thanh toán</Label>
                  <Badge className={PAYMENT_STATUS_MAP[getPaymentStatus(selectedOrder)]?.color}>
                    {PAYMENT_STATUS_MAP[getPaymentStatus(selectedOrder)]?.label}
                  </Badge>
                </div>
              </div>

              {/* Shipping Address */}
              <div>
                <Label className="text-gray-600">Địa chỉ giao hàng</Label>
                <p className="font-semibold">{getShippingAddress(selectedOrder)}</p>
                <p className="text-sm text-gray-600 mt-1">SĐT: {getPhone(selectedOrder)}</p>
              </div>

              {/* Order Items */}
              <div>
                <Label className="text-gray-600 mb-3 block">Sản phẩm</Label>
                <div className="space-y-3">
                  {getOrderItems(selectedOrder).map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                      <img
                        src={item.image ? `http://localhost:5000${item.image}` : "/placeholder.jpg"}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-600">
                          {item.quantity} × {Number(item.price).toLocaleString("vi-VN")}₫
                        </p>
                      </div>
                      <p className="font-semibold">
                        {(item.quantity * Number(item.price)).toLocaleString("vi-VN")}₫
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
                    if (confirm(`Xác nhận chuyển sang trạng thái "${STATUS_MAP[newStatus]?.label}"?`)) {
                      handleUpdateStatus(getOrderId(selectedOrder), newStatus);
                    }
                  }}
                  disabled={loading}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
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