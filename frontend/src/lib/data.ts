// src/data.ts  ← GIỮ TÊN NHƯ CŨ, NHƯNG BÊN TRONG ĐÃ ĐƯỢC "TẨY SẠCH" HOÀN TOÀN!

// Chỉ còn lại các type + 1 ảnh fallback + danh mục
// Không mockPlants, không mockOrders, không mockUsers → toàn bộ lấy từ MySQL thật

export interface Plant {
  id: number;
  name: string;
  price: number;
  category_id?: number;
  category_name?: string;
  description: string;
  image: string;
  stock: number;
  featured: number;
  in_stock?: number;
  created_at?: string;
}

export interface Order {
  id: number;
  total_price: number;
  status: string;
  created_at: string;
  payment_method: string;
  customer_name?: string;
  phone?: string;
  shipping_address?: string;
  product_names?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  isAdmin: boolean;
}

// Ảnh fallback khi ảnh ngoài chết
export const FALLBACK_IMAGE =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDQwMCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMDAgMTAwQzE1MCAxMDAgMTAwIDE1MCAxMDAgMjAwQzEwMCAyNTAgMTUwIDMwMCAyMDAgMzAwQzI1MCAzMDAgMzAwIDI1MCAzMDAgMjAwQzMwMCAxNTAgMjUwIDEwMCAyMDAgMTAwWiIgZmlsbD0iIzEwQjkxMCIvPgo8cGF0aCBkPSJNMTgwIDE2MEwyMjAgMTYwTDIwMCAyMDBMMjIwIDI0MEwxODAgMjQwTDIwMCAyMDBaIiBmaWxsPSIjMTZBNTQzIi8+Cjx0ZXh0IHg9IjIwMCIgeT0iMzUwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNkI3MjgwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiPkltYWdlIG5vdCBhdmFpbGFibGU8L3RleHQ+Cjwvc3ZnPgo=";

// Danh mục để filter (có thể lấy từ backend sau)
export const categories = [
  "Tất cả",
  "Trong nhà",
  "Cây ngoài trời",
  "Thảo mộc & Rau thơm",
] as const;

// Thông tin admin để dev test nhanh (không cần nhập lại)
export const ADMIN_CREDENTIALS = {
  email: "admin@gmail.com",
  password: "123456",
} as const;
