import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, User, Plant, mockPlants, mockUsersWithPassword } from './data.ts';
import { apiPost } from './utils.ts';

interface AuthState {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  getToken: () => string | null;
}

interface CartState {
  items: CartItem[];
  addItem: (plantId: string) => void;
  removeItem: (plantId: string) => void;
  updateQuantity: (plantId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      login: async (email: string, password: string) => {
        try {
          // Try backend first
          const res = await apiPost<{ token: string; user: any }>("/api/auth/login", { email, password });
          const mapped: User = {
            id: String(res.user?._id || res.user?.id),
            email: res.user?.email,
            name: res.user?.name,
            isAdmin: !!res.user?.isAdmin,
          };
          set({ user: mapped, token: res.token });
          return true;
        } catch (e) {
          // Fallback to mock users when backend is unavailable
          console.warn('Backend unavailable, using mock authentication:', e);
          const mockUser = mockUsersWithPassword.find(
            u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
          );
          
          if (mockUser) {
            const { password: _, ...user } = mockUser;
            // Generate a simple mock token for offline mode
            const mockToken = `mock-token-${user.id}-${Date.now()}`;
            set({ user, token: mockToken });
            return true;
          }
          return false;
        }
      },
      logout: () => set({ user: null, token: null }),
      register: async (email: string, password: string, name: string) => {
        try {
          // Try backend first
          const res = await apiPost<any>("/api/auth/register", { email, password, name });
          // auto-login after register
          const loginOk = await get().login(email, password);
          return !!loginOk;
        } catch (e) {
          // Fallback: create a new mock user when backend is unavailable
          console.warn('Backend unavailable, creating mock user:', e);
          // Check if email already exists in mock users
          const existingUser = mockUsersWithPassword.find(
            u => u.email.toLowerCase() === email.toLowerCase()
          );
          
          if (existingUser) {
            return false; // Email already exists
          }
          
          // Create new mock user
          const newUser: User = {
            id: `user-${Date.now()}`,
            email: email.toLowerCase(),
            name: name,
            isAdmin: false,
          };
          
          // Add to mock users list (in memory only, won't persist)
          mockUsersWithPassword.push({
            ...newUser,
            password: password,
          });
          
          // Auto-login
          const mockToken = `mock-token-${newUser.id}-${Date.now()}`;
          set({ user: newUser, token: mockToken });
          return true;
        }
      },
      getToken: () => get().token,
    }),
    {
      name: 'auth-storage',
    }
  )
);

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (plantId: string) => {
        const items = get().items;
        const existingItem = items.find(item => item.id === plantId);
        
        if (existingItem) {
          set({
            items: items.map(item =>
              item.id === plantId
                ? { ...item, quantity: item.quantity + 1 }
                : item
            ),
          });
        } else {
          set({ items: [...items, { id: plantId, quantity: 1 }] });
        }
      },
      removeItem: (plantId: string) => {
        set({ items: get().items.filter(item => item.id !== plantId) });
      },
      updateQuantity: (plantId: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(plantId);
          return;
        }
        
        set({
          items: get().items.map(item =>
            item.id === plantId ? { ...item, quantity } : item
          ),
        });
      },
      clearCart: () => set({ items: [] }),
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },
      getTotalPrice: () => {
        const items = get().items;
        return items.reduce((total, item) => {
          const plant = mockPlants.find(p => p.id === item.id);
          return total + (plant ? plant.price * item.quantity : 0);
        }, 0);
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);