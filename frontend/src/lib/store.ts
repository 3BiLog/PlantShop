// frontend/src/lib/store.ts - COMPLETE FIX

import { create } from "zustand";
import { persist } from "zustand/middleware";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface User {
  id: number | string;
  email: string;
  name: string;
  role: string;
  isAdmin?: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  
  // ✅ LOGIN với email/password - GỌI API THẬT
  login: (email: string, password: string) => Promise<boolean>;
  
  // ✅ REGISTER với thông tin đầy đủ
  register: (email: string, password: string, name: string) => Promise<boolean>;
  
  // ✅ SET USER/TOKEN trực tiếp (dùng khi đã có token)
  setAuth: (user: User, token: string) => void;
  
  // ✅ LOGOUT
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      // ✅ LOGIN FUNCTION - GỌI API THẬT
      login: async (email: string, password: string) => {
        try {
          console.log("🔐 Attempting login...", { email, apiBase: API_BASE });

          const response = await fetch(`${API_BASE}/api/auth/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          });

          const data = await response.json();

          console.log("📥 Login response:", {
            status: response.status,
            ok: response.ok,
            hasToken: !!data.token,
            hasUser: !!data.user
          });

          if (!response.ok) {
            console.error("❌ Login failed:", data.message);
            return false;
          }

          // ✅ Validate response
          if (!data.token || !data.user) {
            console.error("❌ Invalid response format");
            return false;
          }

          // ✅ Check không phải mock token
          if (data.token.startsWith('mock-')) {
            console.error("❌ Received mock token - backend not connected!");
            return false;
          }

          // ✅ Save to store
          set({
            user: {
              ...data.user,
              isAdmin: data.user.role === 'admin'
            },
            token: data.token
          });

          console.log("✅ Login successful!", {
            userId: data.user.id,
            email: data.user.email,
            role: data.user.role,
            tokenPreview: data.token.substring(0, 30) + "..."
          });

          return true;
        } catch (error) {
          console.error("❌ Login error:", error);
          return false;
        }
      },

      // ✅ REGISTER FUNCTION - GỌI API THẬT
      register: async (email: string, password: string, name: string) => {
        try {
          console.log("📝 Attempting registration...", { email, name });

          const response = await fetch(`${API_BASE}/api/auth/register`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password, name }),
          });

          const data = await response.json();

          console.log("📥 Register response:", {
            status: response.status,
            ok: response.ok,
            data
          });

          if (!response.ok) {
            console.error("❌ Registration failed:", data.message);
            return false;
          }

          if (!data.token || !data.user) {
            console.error("❌ Invalid response format");
            return false;
          }

          // ✅ Auto login after register
          set({
            user: {
              ...data.user,
              isAdmin: data.user.role === 'admin'
            },
            token: data.token
          });

          console.log("✅ Registration successful!");
          return true;
        } catch (error) {
          console.error("❌ Registration error:", error);
          return false;
        }
      },

      // ✅ SET AUTH (dùng khi đã có token sẵn)
      setAuth: (user: User, token: string) => {
        console.log("🔐 Setting auth:", { 
          user, 
          token: token.substring(0, 30) + "..." 
        });
        
        set({
          user: {
            ...user,
            isAdmin: user.role === 'admin'
          },
          token
        });
      },

      // ✅ LOGOUT
      logout: () => {
        console.log("🚪 Logging out...");
        set({ user: null, token: null });
      },
    }),
    {
      name: "auth-storage",
    }
  )
);

// ✅ Helper để check auth
export const useIsAuthenticated = () => {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  return !!user && !!token && !token.startsWith('mock-');
};

// ✅ Helper để check admin
export const useIsAdmin = () => {
  const user = useAuthStore((state) => state.user);
  return user?.role === 'admin' || user?.isAdmin === true;
};