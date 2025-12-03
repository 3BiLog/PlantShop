// src/lib/store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

// ==================== TYPES ====================
export interface User {
  id: number | string;
  email: string;
  name: string;
  role: "admin" | "customer";
  token?: string;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

// ==================== AUTH STORE ====================
interface AuthState {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  getToken: () => string | null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      login: async (email: string, password: string) => {
        try {
          const { apiPost } = await import("./utils");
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
          return true;
        } catch (err: any) {
          console.error("❌ Login failed:", err);
          alert(err.message || "Sai email hoặc mật khẩu!");
          return false;
        }
      },

      logout: () => {
        set({ user: null, token: null });
        localStorage.removeItem("plantshop-auth");
      },

      register: async (email: string, password: string, name: string) => {
        try {
          const { apiPost } = await import("./utils");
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
interface CartStore {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  setItems: (items: CartItem[]) => void;
}

// ✅ Cart KHÔNG dùng localStorage (sync từ server)
export const useCartStore = create<CartStore>()((set, get) => ({
  items: [],

  addItem: (item, quantity = 1) => {
    set((state) => {
      const existing = state.items.find((i) => i.id === item.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i
          ),
        };
      }
      return {
        items: [...state.items, { ...item, quantity }],
      };
    });
  },

  updateQuantity: (id, quantity) => {
    set((state) => ({
      items:
        quantity <= 0
          ? state.items.filter((i) => i.id !== id)
          : state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
    }));
  },

  removeItem: (id) => {
    set((state) => ({
      items: state.items.filter((i) => i.id !== id),
    }));
  },

  clearCart: () => set({ items: [] }),

  getTotalItems: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },

  getTotalPrice: () => {
    return get().items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  },

  setItems: (items) => set({ items }),
}));
