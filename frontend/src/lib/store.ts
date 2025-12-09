// frontend/src/lib/store.ts - COMPLETE VERSION với Cart và updateUser

import { create } from "zustand";
import { persist } from "zustand/middleware";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

// ===== INTERFACES =====
interface User {
  id: number | string;
  email: string;
  name: string;
  role: string;
  isAdmin?: boolean;
}

interface CartItem {
  id: number;
  productId: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

// ===== AUTH STORE =====
interface AuthState {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void; // NEW
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      login: async (email: string, password: string) => {
        try {
          console.log("🔐 Login attempt:", { email, api: API_BASE });

          const response = await fetch(`${API_BASE}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });

          if (!response.ok) {
            const error = await response.json();
            console.error("❌ Login failed:", error);
            return false;
          }

          const data = await response.json();

          if (!data.token || !data.user) {
            console.error("❌ Invalid response");
            return false;
          }

          if (data.token.startsWith("mock-")) {
            console.error("❌ Mock token detected");
            return false;
          }

          set({
            user: {
              ...data.user,
              isAdmin: data.user.role === "admin",
            },
            token: data.token,
          });

          console.log("✅ Login success");
          return true;
        } catch (error) {
          console.error("❌ Login error:", error);
          return false;
        }
      },

      register: async (email: string, password: string, name: string) => {
        try {
          console.log("📝 Register attempt:", { email, name });

          const response = await fetch(`${API_BASE}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password, name }),
          });

          if (!response.ok) {
            console.error("❌ Register failed");
            return false;
          }

          const data = await response.json();

          if (!data.token || !data.user) {
            console.error("❌ Invalid response");
            return false;
          }

          set({
            user: {
              ...data.user,
              isAdmin: data.user.role === "admin",
            },
            token: data.token,
          });

          console.log("✅ Register success");
          return true;
        } catch (error) {
          console.error("❌ Register error:", error);
          return false;
        }
      },

      setAuth: (user: User, token: string) => {
        set({
          user: {
            ...user,
            isAdmin: user.role === "admin",
          },
          token,
        });
      },

      logout: () => {
        set({ user: null, token: null });
      },

      // NEW: Hàm cập nhật thông tin user
      updateUser: (userData: Partial<User>) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null
        }));
        console.log("✅ User updated:", userData);
      },
    }),
    {
      name: "auth-storage",
      onRehydrateStorage: () => (state) => {
        if (state?.token?.startsWith("mock-")) {
          console.warn("⚠️ Mock token detected, clearing...");
          state.user = null;
          state.token = null;
        }
      },
    }
  )
);

// ===== CART STORE =====
interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const items = get().items;
        const existingItem = items.find((i) => i.productId === item.productId);

        if (existingItem) {
          // Update quantity if item exists
          set({
            items: items.map((i) =>
              i.productId === item.productId
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            ),
          });
        } else {
          // Add new item
          set({
            items: [...items, { ...item, id: Date.now() }],
          });
        }

        console.log("✅ Item added to cart:", item.name);
      },

      removeItem: (productId) => {
        set({
          items: get().items.filter((i) => i.productId !== productId),
        });
        console.log("🗑️ Item removed from cart:", productId);
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }

        set({
          items: get().items.map((i) =>
            i.productId === productId ? { ...i, quantity } : i
          ),
        });
      },

      clearCart: () => {
        set({ items: [] });
        console.log("🗑️ Cart cleared");
      },

      getTotal: () => {
        return get().items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: "cart-storage",
    }
  )
);

// ===== HELPERS =====
export const useIsAuthenticated = () => {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  return !!user && !!token && !token.startsWith("mock-");
};

export const useIsAdmin = () => {
  const user = useAuthStore((state) => state.user);
  return user?.role === "admin" || user?.isAdmin === true;
};