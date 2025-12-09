// src/pages/admin/utils/constants.ts
import { Clock, CheckCircle, Truck, PackageIcon } from "lucide-react";

export const CATEGORIES = [
  { id: 1, name: "Cây để bàn" },
  { id: 2, name: "Cây dây leo" },
  { id: 3, name: "Sen đá & Xương rồng" },
  { id: 4, name: "Cây có hoa" },
];

export const STATUS_MAP: Record<string, any> = {
  pending: { label: "Chờ xác nhận", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  confirmed: { label: "Đã xác nhận", color: "bg-blue-100 text-blue-800", icon: CheckCircle },
  shipping: { label: "Đang giao", color: "bg-purple-100 text-purple-800", icon: Truck },
  completed: { label: "Hoàn thành", color: "bg-green-100 text-green-800", icon: PackageIcon },
  paid: { label: "Đã thanh toán", color: "bg-green-100 text-green-800", icon: CheckCircle },
  canceled: { label: "Đã hủy", color: "bg-red-100 text-red-800", icon: PackageIcon },
};

export const PAYMENT_STATUS_MAP: Record<string, any> = {
  pending: { label: "Chưa thanh toán", color: "bg-gray-100 text-gray-800" },
  paid: { label: "Đã thanh toán", color: "bg-green-100 text-green-800" },
  failed: { label: "Thất bại", color: "bg-red-100 text-red-800" },
  refunded: { label: "Đã hoàn tiền", color: "bg-blue-100 text-blue-800" },
};

export const CHART_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];