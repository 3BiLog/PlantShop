import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../../components/ui/select";
import { TrendingUp as ChartIcon } from "lucide-react"; // ĐÃ SỬA
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from "recharts";
import { Order } from "../../types/dashboard.types"; // ĐÃ SỬA
import { getTotalPrice } from "../../utils/orderHelpers"; // ĐÃ SỬA
interface RevenueChartProps {
  orders: Order[];
}

export function RevenueChart({ orders }: RevenueChartProps) {
  const [timeRange, setTimeRange] = useState<'day' | 'month' | 'year'>('month');
  
  const revenueData = useMemo(() => {
    const now = new Date();
    const data = [];
    
    if (timeRange === 'day') {
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(now.getDate() - i);
        const dateStr = date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
        
        const dailyOrders = orders.filter(order => {
          const orderDate = new Date(order.createdAt || order.created_at || '');
          return orderDate.toDateString() === date.toDateString();
        });
        
        const revenue = dailyOrders.reduce((sum, order) => 
          sum + getTotalPrice(order), 0
        );
        
        data.push({ date: dateStr, revenue });
      }
    } 
    else if (timeRange === 'month') {
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(now.getMonth() - i);
        const monthStr = date.toLocaleDateString('vi-VN', { month: 'short', year: 'numeric' });
        
        const monthlyOrders = orders.filter(order => {
          const orderDate = new Date(order.createdAt || order.created_at || '');
          return orderDate.getMonth() === date.getMonth() && 
                 orderDate.getFullYear() === date.getFullYear();
        });
        
        const revenue = monthlyOrders.reduce((sum, order) => 
          sum + getTotalPrice(order), 0
        );
        
        data.push({ date: monthStr, revenue });
      }
    }
    else if (timeRange === 'year') {
      for (let i = 4; i >= 0; i--) {
        const year = now.getFullYear() - i;
        const yearlyOrders = orders.filter(order => {
          const orderDate = new Date(order.createdAt || order.created_at || '');
          return orderDate.getFullYear() === year;
        });
        
        const revenue = yearlyOrders.reduce((sum, order) => 
          sum + getTotalPrice(order), 0
        );
        
        data.push({ date: `${year}`, revenue });
      }
    }
    
    return data;
  }, [orders, timeRange]);
  
  return (
    <Card className="lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">Doanh thu theo thời gian</CardTitle>
        <div className="flex items-center gap-2">
          <ChartIcon className="h-4 w-4 text-green-600" />
          <Select value={timeRange} onValueChange={(v: 'day' | 'month' | 'year') => setTimeRange(v)}>
            <SelectTrigger className="w-[120px] h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Theo ngày</SelectItem>
              <SelectItem value="month">Theo tháng</SelectItem>
              <SelectItem value="year">Theo năm</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={revenueData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickMargin={10}
              />
              <YAxis 
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                tick={{ fontSize: 12 }}
              />
              <Tooltip 
                formatter={(value) => [`${Number(value).toLocaleString()}đ`, 'Doanh thu']}
                labelFormatter={(label) => `Thời gian: ${label}`}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#10b981"
                fill="url(#colorRevenue)"
                fillOpacity={0.6}
                strokeWidth={2}
                name="Doanh thu"
              />
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}