export interface Plant {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  careInstructions: string;
  featured: boolean;
  inStock: boolean;
}

export interface CartItem {
  id: string;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: { plantId: string; quantity: number; price: number }[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  createdAt: string;
  customerName: string;
  customerEmail: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  isAdmin: boolean;
}

// Fallback image for when external images fail to load
const FALLBACK_IMAGE = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDQwMCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMDAgMTAwQzE1MCAxMDAgMTAwIDE1MCAxMDAgMjAwQzEwMCAyNTAgMTUwIDMwMCAyMDAgMzAwQzI1MCAzMDAgMzAwIDI1MCAzMDAgMjAwQzMwMCAxNTAgMjUwIDEwMCAyMDAgMTAwWiIgZmlsbD0iIzEwQjkxMCIvPgo8cGF0aCBkPSJNMTgwIDE2MEwyMjAgMTYwTDIwMCAyMDBMMjIwIDI0MEwxODAgMjQwTDIwMCAyMDBaIiBmaWxsPSIjMTZBNTQzIi8+Cjx0ZXh0IHg9IjIwMCIgeT0iMzUwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNkI3MjgwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiPkltYWdlIG5vdCBhdmFpbGFibGU8L3RleHQ+Cjwvc3ZnPgo=';

export const mockPlants: Plant[] = [
  {
    id: '1',
    name: 'Monstera Deliciosa',
    price: 45.99,
    category: 'Indoor',
    image: 'https://images.unsplash.com/photo-1545239705-1564e58b9e4b?w=400&h=400&fit=crop',
    description: 'A stunning tropical plant with large, glossy leaves that develop beautiful splits as they mature.',
    careInstructions: 'Bright, indirect light. Water when top inch of soil is dry. Prefers humidity.',
    featured: true,
    inStock: true,
  },
  {
    id: '2',
    name: 'Snake Plant',
    price: 29.99,
    category: 'Indoor',
    image: 'https://images.unsplash.com/photo-1593691509543-c55fb32d8de5?w=400&h=400&fit=crop',
    description: 'Low-maintenance plant perfect for beginners. Known for its air-purifying qualities.',
    careInstructions: 'Low to bright light. Water sparingly, allow soil to dry completely between waterings.',
    featured: true,
    inStock: true,
  },
  {
    id: '3',
    name: 'Fiddle Leaf Fig',
    price: 65.99,
    category: 'Indoor',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop',
    description: 'Statement plant with large, violin-shaped leaves. Perfect for adding drama to any room.',
    careInstructions: 'Bright, indirect light. Water when top 2 inches of soil are dry. Avoid moving frequently.',
    featured: false,
    inStock: true,
  },
  {
    id: '4',
    name: 'Peace Lily',
    price: 24.99,
    category: 'Indoor',
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=400&fit=crop',
    description: 'Elegant plant with white blooms and glossy green leaves. Great for low-light areas.',
    careInstructions: 'Low to medium light. Keep soil consistently moist but not waterlogged.',
    featured: false,
    inStock: true,
  },
  {
    id: '5',
    name: 'Rubber Plant',
    price: 39.99,
    category: 'Indoor',
    image: 'https://images.unsplash.com/photo-1509423350716-97f2360af2e4?w=400&h=400&fit=crop',
    description: 'Classic houseplant with thick, glossy leaves. Easy to care for and fast-growing.',
    careInstructions: 'Bright, indirect light. Water when top inch of soil is dry.',
    featured: true,
    inStock: true,
  },
  {
    id: '6',
    name: 'Lavender',
    price: 18.99,
    category: 'Outdoor',
    image: 'https://images.unsplash.com/photo-1499002238440-d264edd596ec?w=400&h=400&fit=crop',
    description: 'Fragrant herb perfect for gardens. Attracts pollinators and has culinary uses.',
    careInstructions: 'Full sun. Well-draining soil. Water deeply but infrequently.',
    featured: false,
    inStock: true,
  },
  {
    id: '7',
    name: 'Rosemary',
    price: 16.99,
    category: 'Herbs',
    image: 'https://images.unsplash.com/photo-1586165368502-1bad197a6461?w=400&h=400&fit=crop',
    description: 'Aromatic herb perfect for cooking. Drought-tolerant and evergreen.',
    careInstructions: 'Full sun. Well-draining soil. Allow to dry between waterings.',
    featured: false,
    inStock: true,
  },
  {
    id: '8',
    name: 'Basil',
    price: 12.99,
    category: 'Herbs',
    image: 'https://images.unsplash.com/photo-1618164435735-413d3b066c9a?w=400&h=400&fit=crop',
    description: 'Essential culinary herb with fresh, aromatic leaves. Perfect for pasta and pizza.',
    careInstructions: 'Bright light. Keep soil consistently moist. Pinch flowers to encourage leaf growth.',
    featured: false,
    inStock: true,
  },
];

export const mockOrders: Order[] = [
  {
    id: 'order-1',
    userId: 'user-1',
    items: [
      { plantId: '1', quantity: 1, price: 45.99 },
      { plantId: '2', quantity: 2, price: 29.99 },
    ],
    total: 105.97,
    status: 'delivered',
    createdAt: '2024-01-15T10:30:00Z',
    customerName: 'John Doe',
    customerEmail: 'john@example.com',
  },
  {
    id: 'order-2',
    userId: 'user-2',
    items: [
      { plantId: '3', quantity: 1, price: 65.99 },
    ],
    total: 65.99,
    status: 'shipped',
    createdAt: '2024-01-20T14:15:00Z',
    customerName: 'Jane Smith',
    customerEmail: 'jane@example.com',
  },
];

// Mock user with password for offline mode
export interface MockUserWithPassword extends User {
  password: string;
}

// Default accounts for offline mode
export const mockUsersWithPassword: MockUserWithPassword[] = [
  {
    id: 'admin-1',
    email: 'admin@plantshop.com',
    name: 'Admin User',
    isAdmin: true,
    password: 'admin',
  },
  {
    id: 'user-1',
    email: 'user@example.com',
    name: 'User',
    isAdmin: false,
    password: 'user',
  },
];

export const mockUsers: User[] = mockUsersWithPassword.map(({ password, ...user }) => user);

export const categories = ['All', 'Indoor', 'Outdoor', 'Herbs'];