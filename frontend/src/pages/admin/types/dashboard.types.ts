// src/pages/admin/types/dashboard.types.ts
export interface Plant {
  _id?: string;
  id?: string | number;
  name: string;
  price: number;
  category_id?: number;
  category?: string;
  image?: string;
  images?: string[];
  description?: string;
  careInstructions?: string;
  featured?: boolean;
  stock?: number;
}

export interface OrderItem {
  productId: string | number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface Order {
  _id?: string;
  id?: number;
  order_id?: number;
  totalPrice?: number;
  total_price?: number;
  status: string;
  user?: { name: string };
  user_name?: string;
  customer_name?: string;
  createdAt?: string;
  created_at?: string;
  payment_method?: string;
  paymentMethod?: string;
  payment_status?: string;
  paymentStatus?: string;
  shipping_address?: string;
  phone?: string;
  items?: OrderItem[] | string;
}

export interface RevenueChartProps {
  orders: Order[];
}

export interface TopProductsChartProps {
  orders: Order[];
  products: Plant[];
}