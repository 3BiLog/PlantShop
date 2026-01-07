// // src/lib/cartStore.ts
// import { create } from "zustand";

// interface CartItem {
//   id: string;
//   name: string;
//   price: number;
//   image: string;
//   quantity: number;
// }

// interface CartStore {
//   items: CartItem[];
//   addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
//   updateQuantity: (id: string, quantity: number) => void;
//   removeItem: (id: string) => void;
//   clearCart: () => void;
//   getTotalItems: () => number;
//   getTotalPrice: () => number;
//   setItems: (items: CartItem[]) => void;
// }

// // ✅ LOẠI BỎ PERSIST - Giỏ hàng chỉ lưu trên server, không lưu localStorage
// export const useCartStore = create<CartStore>()((set, get) => ({
//   items: [],

//   addItem: (item, quantity = 1) => {
//     set((state) => {
//       const existing = state.items.find((i) => i.id === item.id);
//       if (existing) {
//         return {
//           items: state.items.map((i) =>
//             i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i
//           ),
//         };
//       }
//       return {
//         items: [...state.items, { ...item, quantity }],
//       };
//     });
//   },

//   updateQuantity: (id, quantity) => {
//     set((state) => ({
//       items:
//         quantity <= 0
//           ? state.items.filter((i) => i.id !== id)
//           : state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
//     }));
//   },

//   removeItem: (id) => {
//     set((state) => ({
//       items: state.items.filter((i) => i.id !== id),
//     }));
//   },

//   clearCart: () => {
//     set({ items: [] });
//   },

//   getTotalItems: () => {
//     return get().items.reduce((sum, item) => sum + item.quantity, 0);
//   },

//   getTotalPrice: () => {
//     return get().items.reduce(
//       (sum, item) => sum + item.price * item.quantity,
//       0
//     );
//   },

//   setItems: (items) => {
//     set({ items });
//   },
// }));
// // src/lib/utils.ts
// import { type ClassValue, clsx } from "clsx";
// import { twMerge } from "tailwind-merge";
// import { useAuthStore } from "./store";

// export function cn(...inputs: ClassValue[]) {
//   return twMerge(clsx(inputs));
// }

// const API_BASE_URL = "http://localhost:5000";

// // ===== HÀM ĐỌC LỖI AN TOÀN =====
// async function safeReadError(res: Response): Promise<string> {
//   try {
//     const data = await res.json();
//     return data?.message || data?.error || res.statusText;
//   } catch {
//     return res.statusText;
//   }
// }

// // ===== HÀM REQUEST CHUNG =====
// async function request<T>(
//   method: string,
//   path: string,
//   body?: any,
//   extraOptions: RequestInit = {}
// ): Promise<T> {
//   const { token } = useAuthStore.getState();

//   const isFormData = body instanceof FormData;

//   const headers: HeadersInit = {
//     ...(token ? { Authorization: `Bearer ${token}` } : {}),
//     ...(!isFormData && body ? { "Content-Type": "application/json" } : {}),
//     ...(extraOptions.headers || {}),
//   };

//   const res = await fetch(`${API_BASE_URL}${path}`, {
//     method,
//     credentials: "include",
//     headers,
//     body: body
//       ? isFormData
//         ? body // FormData giữ nguyên
//         : JSON.stringify(body)
//       : undefined,
//     ...extraOptions,
//   });

//   if (!res.ok) {
//     throw new Error(await safeReadError(res));
//   }

//   return res.json();
// }

// // ===== GET REQUEST =====
// export function apiGet<T>(path: string, options: RequestInit = {}) {
//   return request<T>("GET", path, undefined, options);
// }

// // ===== POST REQUEST =====
// export function apiPost<T>(
//   path: string,
//   body?: any,
//   options: RequestInit = {}
// ) {
//   return request<T>("POST", path, body, options);
// }

// // ===== PUT REQUEST =====
// export function apiPut<T>(path: string, body?: any, options: RequestInit = {}) {
//   return request<T>("PUT", path, body, options);
// }

// // ===== DELETE REQUEST =====
// export function apiDelete<T>(path: string, options: RequestInit = {}) {
//   return request<T>("DELETE", path, undefined, options);
// }

// // ===== HÀM XỬ LÝ URL HÌNH ẢNH =====
// export function getImageUrl(imagePath: string): string {
//   if (!imagePath) return "/placeholder-plant.jpg";

//   // Nếu là URL Cloudinary hoặc HTTP
//   if (imagePath.startsWith("http")) {
//     return imagePath;
//   }

//   // Nếu là đường dẫn local (/uploads/...)
//   if (imagePath.startsWith("/")) {
//     return `${API_BASE_URL}${imagePath}`;
//   }

//   // Nếu là đường dẫn tương đối (uploads/...)
//   return `${API_BASE_URL}/${imagePath}`;
// }

// // ===== HÀM FORMAT TIỀN TỆ =====
// export function formatPrice(price: number): string {
//   return new Intl.NumberFormat("vi-VN", {
//     style: "currency",
//     currency: "VND",
//   }).format(price);
// }

// // ===== HÀM FORMAT NGÀY THÁNG =====
// export function formatDate(date: string | Date): string {
//   return new Intl.DateTimeFormat("vi-VN", {
//     year: "numeric",
//     month: "long",
//     day: "numeric",
//   }).format(new Date(date));
// }
