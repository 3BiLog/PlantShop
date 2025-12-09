// src/pages/admin/utils/orderHelpers.ts
import { Order, OrderItem } from "../types/dashboard.types";

export const getOrderId = (order: Order): string => {
  const id = order._id || order.id || order.order_id;
  return String(id || "N/A");
};

export const getTotalPrice = (order: Order): number => {
  return Number(order.totalPrice || order.total_price || 0);
};

export const getOrderItems = (order: Order): OrderItem[] => {
  if (!order.items) {
    console.log("⚠️ Order has no items:", order);
    return [];
  }
  
  try {
    if (typeof order.items === 'string') {
      const parsed = JSON.parse(order.items);
      
      if (Array.isArray(parsed)) {
        return parsed.map(item => ({
          productId: item.productId || item.product_id || item.id || 0,
          name: item.name || 'Sản phẩm không tên',
          price: item.price || 0,
          quantity: item.quantity || 0,
          image: item.image || item.images?.[0] || ''
        }));
      }
      
      if (parsed.items && Array.isArray(parsed.items)) {
        return parsed.items.map(item => ({
          productId: item.productId || item.product_id || item.id || 0,
          name: item.name || 'Sản phẩm không tên',
          price: item.price || 0,
          quantity: item.quantity || 0,
          image: item.image || item.images?.[0] || ''
        }));
      }
      
      return [];
    }
    
    if (Array.isArray(order.items)) {
      return order.items.map(item => ({
        productId: item.productId || item.product_id || item.id || 0,
        name: item.name || 'Sản phẩm không tên',
        price: item.price || 0,
        quantity: item.quantity || 0,
        image: item.image || item.images?.[0] || ''
      }));
    }
    
    console.log("❌ Items không phải string hoặc array:", typeof order.items, order.items);
    return [];
  } catch (error) {
    console.error("❌ Lỗi parse order items:", error, "Raw items:", order.items);
    return [];
  }
};

export const getUserName = (order: Order): string => {
  return order.user?.name || order.user_name || order.customer_name || "Khách vãng lai";
};

export const getCreatedDate = (order: Order): string => {
  const dateStr = order.createdAt || order.created_at;
  if (!dateStr) return "N/A";
  try {
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return dateStr;
  }
};

export const getPaymentMethod = (order: Order): string => {
  return order.payment_method || order.paymentMethod || "COD";
};

export const getPaymentStatus = (order: Order): string => {
  return order.payment_status || order.paymentStatus || "pending";
};

export const getShippingAddress = (order: Order): string => {
  return order.shipping_address || "Chưa có địa chỉ";
};

export const getPhone = (order: Order): string => {
  return order.phone || "Chưa có SĐT";
};

export const calculateOrderStats = (orders: Order[]) => {
  return {
    total: orders.length,
    pending: orders.filter(o => o.status === "pending").length,
    confirmed: orders.filter(o => o.status === "confirmed").length,
    shipping: orders.filter(o => o.status === "shipping").length,
    completed: orders.filter(o => o.status === "completed" || o.status === "paid").length,
    totalRevenue: orders.reduce((sum, o) => sum + getTotalPrice(o), 0)
  };
};