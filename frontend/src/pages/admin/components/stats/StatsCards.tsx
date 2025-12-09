import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../components/ui/card";
import { DollarSign, Package, Leaf, Users } from "lucide-react";
import { Order, Plant } from "../../types/dashboard.types"; // ĐÃ SỬA

interface StatsCardsProps {
  orders: Order[];
  products: Plant[];
  totalRevenue: number;
}

export function StatsCards({ orders, products, totalRevenue }: StatsCardsProps) {
  const stats = [
    {
      title: "Doanh thu",
      value: `${totalRevenue.toLocaleString()}đ`,
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    {
      title: "Đơn hàng",
      value: orders.length.toString(),
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      title: "Sản phẩm",
      value: products.length.toString(),
      icon: Leaf,
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    {
      title: "Khách hàng",
      value: "156", // Bạn có thể thay bằng dữ liệu thực từ API
      icon: Users,
      color: "text-purple-600",
      bgColor: "bg-purple-50"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className={`hover:shadow-md transition-shadow ${stat.bgColor}`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <Icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stat.value}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}