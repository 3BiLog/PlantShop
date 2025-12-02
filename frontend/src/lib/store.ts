// src/store.ts ← PHIÊN BẢN THẦN THÁNH – ĐÃ FIX HOÀN TOÀN, CHUẨN 100% VỚI BACKEND!!!

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apiPost, apiGet } from "./api";

// CẬP NHẬT USER INTERFACE – BẮT BUỘC CÓ role!!!
export interface User {
  id: number | string;
  email: string;
  name: string;
  role: "admin" | "customer"; // CHUẨN NHẤT – DÙNG CÁI NÀY!!!
  token?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  getToken: () => string | null;
}

interface CartItem {
  id: string;
  quantity: number;
  cartItemId?: number;
}

export interface ServerCartItem {
  id: number;
  product_id: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (plantId: string) => void;
  removeItem: (plantId: string) => void;
  updateQuantity: (plantId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  setItems: (items: CartItem[]) => void;
}

// ==================== AUTH STORE ====================
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      login: async (email: string, password: string) => {
        try {
          const res = await apiPost<{ token: string; user: any }>(
            "/api/auth/login",
            {
              email,
              password,
            }
          );

          // ĐẢM BẢO LUÔN CÓ role – backend trả về role rồi thì dùng, không thì fallback
          const mappedUser: User = {
            id: res.user.id || res.user._id,
            email: res.user.email,
            name: res.user.name || email.split("@")[0],
            role: res.user.role === "admin" ? "admin" : "customer", // QUAN TRỌNG NHẤT!!!
          };

          set({ user: mappedUser, token: res.token });
          await refreshCartFromServer();
          return true;
        } catch (err: any) {
          console.error("Login thất bại:", err);
          alert(err.message || "Sai email hoặc mật khẩu!");
          return false;
        }
      },

      logout: () => {
        set({ user: null, token: null });
        localStorage.removeItem("plantshop-auth");
        useCartStore.getState().clearCart();
      },

      register: async (email: string, password: string, name: string) => {
        try {
          await apiPost("/api/auth/register", { email, password, name });
          return await get().login(email, password);
        } catch (err: any) {
          alert(err.message || "Đăng ký thất bại!");
          return false;
        }
      },

      getToken: () => get().token,
    }),
    {
      name: "plantshop-auth",
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);

// ==================== CART STORE ====================
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (plantId: string) => {
        set((state) => {
          const existing = state.items.find((i) => i.id === plantId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === plantId ? { ...i, quantity: i.quantity + 1 } : i
              ),
            };
          }
          return { items: [...state.items, { id: plantId, quantity: 1 }] };
        });
      },

      removeItem: (plantId: string) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== plantId),
        })),

      updateQuantity: (plantId: string, quantity: number) => {
        if (quantity <= 0) return get().removeItem(plantId);
        set((state) => ({
          items: state.items.map((i) =>
            i.id === plantId ? { ...i, quantity } : i
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      getTotalItems: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),

      setItems: (items: CartItem[]) => set({ items }),
    }),
    {
      name: "plantshop-cart",
    }
  )
);

// ==================== Helper tính tiền giỏ hàng ====================
const plantPriceCache = new Map<string, number>();

export const getPlantPrice = async (plantId: string): Promise<number> => {
  if (plantPriceCache.has(plantId)) {
    return plantPriceCache.get(plantId)!;
  }

  try {
    const plant = await apiGet<any>(`/api/products/${plantId}`);
    const price = plant.price;
    plantPriceCache.set(plantId, price);
    return price;
  } catch {
    return 0;
  }
};

export const getCartTotalPrice = async (): Promise<number> => {
  const items = useCartStore.getState().items;
  let total = 0;
  for (const item of items) {
    const price = await getPlantPrice(item.id);
    total += price * item.quantity;
  }
  return total;
};

export const refreshCartFromServer = async (): Promise<void> => {
  try {
    const serverItems = await apiGet<ServerCartItem[]>("/api/cart");
    const normalized: CartItem[] = serverItems.map((item) => ({
      id: String(item.product_id),
      quantity: item.quantity,
      cartItemId: item.id,
    }));
    useCartStore.getState().setItems(normalized);
  } catch (err) {
    console.error("Không tải được giỏ hàng từ server:", err);
  }
};
