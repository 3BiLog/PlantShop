// src/store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apiPost } from "./api";

// ==================== USER ====================
export interface User {
  id: number | string;
  email: string;
  name: string;
  role: "admin" | "customer";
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

// ==================== CART ====================
interface CartItem {
  id: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (plantId: string) => void;
  removeItem: (plantId: string) => void;
  updateQuantity: (plantId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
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
            { email, password }
          );

          const mappedUser: User = {
            id: res.user.id || res.user._id,
            email: res.user.email,
            name: res.user.name || email.split("@")[0],
            role: res.user.role === "admin" ? "admin" : "customer",
          };

          set({ user: mappedUser, token: res.token });
          console.log("✅ Login thành công, token:", res.token);
          return true;
        } catch (err: any) {
          console.error("❌ Login thất bại:", err);
          alert(err.message || "Sai email hoặc mật khẩu!");
          return false;
        }
      },

      logout: () => {
        set({ user: null, token: null });
        localStorage.removeItem("plantshop-auth");
        console.log("🔒 Logged out, token cleared");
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
    }),
    {
      name: "plantshop-cart",
    }
  )
);

// ==================== HELPER ====================
const plantPriceCache = new Map<string, number>();

// ==================== API GET WITH TOKEN ====================
export const apiGetWithToken = async <T>(url: string): Promise<T> => {
  const token = useAuthStore.getState().token;
  console.log("🔗 Fetching URL:", url);
  console.log("🛡️ Authorization token:", token);

  const res = await fetch(`http://localhost:5000${url}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("❌ Fetch error:", res.status, text);
    throw new Error(`${res.status} ${res.statusText}`);
  }

  return await res.json();
};

// ==================== Cart Price Helper ====================
export const getPlantPrice = async (plantId: string): Promise<number> => {
  if (plantPriceCache.has(plantId)) return plantPriceCache.get(plantId)!;
  try {
    const plant = await apiGetWithToken<any>(`/api/products/${plantId}`);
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
