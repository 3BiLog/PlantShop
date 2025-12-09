import React, { useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../components/ui/card";
import { Button } from "../../../../components/ui/button";
import { PackageIcon, Star } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Order, Plant } from "../../types/dashboard.types"; // ĐÃ SỬA
import { getOrderItems } from "../../utils/orderHelpers"; // ĐÃ SỬA
import { CHART_COLORS } from "../../utils/constants"; // ĐÃ SỬA
interface TopProductsChartProps {
  orders: Order[];
  products: Plant[];
}

export function TopProductsChart({ orders, products }: TopProductsChartProps) {
  const topProducts = useMemo(() => {
    const productSales = new Map<string | number, { 
      id: string | number; 
      name: string; 
      quantity: number; 
      revenue: number;
      image?: string;
    }>();
    
    orders.forEach((order) => {
      try {
        const items = getOrderItems(order);
        
        items.forEach((item) => {
          const productId = item.productId;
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
        console.error(`❌ Lỗi xử lý đơn hàng:`, error);
      }
    });
    
    const sorted = Array.from(productSales.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 4);
    
    return sorted;
  }, [orders]);
  
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log("=== DEBUG TopProductsChart ===");
      console.log("Orders:", orders);
      console.log("Products:", products);
      console.log("Top products result:", topProducts);
      console.log("=============================");
    }
  }, [orders, products, topProducts]);
  
  const chartData = topProducts.map(product => ({
    name: product.name.length > 15 ? product.name.substring(0, 15) + '...' : product.name,
    quantity: product.quantity,
    revenue: product.revenue,
  }));
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">Top 4 sản phẩm bán chạy</CardTitle>
        <Star className="h-4 w-4 text-yellow-600" />
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          {topProducts.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height="60%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="quantity"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value, name) => {
                      if (name === 'quantity') return [value, 'Số lượng bán'];
                      if (name === 'revenue') return [`${Number(value).toLocaleString()}đ`, 'Doanh thu'];
                      return value;
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              
              <div className="mt-4 space-y-3">
                {topProducts.map((product, index) => (
                  <div key={product.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}>
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{product.name}</p>
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>Đã bán: {product.quantity}</span>
                        <span>{product.revenue.toLocaleString()}đ</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <PackageIcon className="h-12 w-12 mb-2" />
              <p>Chưa có dữ liệu bán hàng</p>
              <p className="text-xs mt-2">Số đơn hàng: {orders.length}</p>
              {orders.length > 0 && process.env.NODE_ENV === 'development' && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-2"
                  onClick={() => {
                    console.log("Debug orders:", orders);
                    console.log("Debug getOrderItems:", orders.map(o => getOrderItems(o)));
                  }}
                >
                  Debug Data
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}