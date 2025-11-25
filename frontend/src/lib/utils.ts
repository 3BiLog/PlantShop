import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useAuthStore } from "./store"; // quan trọng: lấy token từ store

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// API Base URL
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Hàm helper nhỏ để đọc lỗi đẹp hơn
async function safeReadError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    return data?.message || data?.error || res.statusText;
  } catch {
    return res.statusText;
  }
}

// GET request — tự động lấy token từ store
export async function apiGet<T>(path: string): Promise<T> {
  const { token } = useAuthStore.getState();

  const res = await fetch(`${API_BASE}${path}`, {
    method: "GET",
    credentials: "include", // để nhận cookie nếu backend dùng session
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

  if (!res.ok) {
    throw new Error(await safeReadError(res));
  }

  return res.json();
}

// POST request — tự động lấy token từ store
export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const { token } = useAuthStore.getState();

  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    throw new Error(await safeReadError(res));
  }

  return res.json();
}

// (Tùy chọn) Nếu bạn cần PUT, DELETE, PATCH thì thêm tương tự
export async function apiPut<T>(path: string, body?: unknown): Promise<T> {
  const { token } = useAuthStore.getState();

  const res = await fetch(`${API_BASE}${path}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) throw new Error(await safeReadError(res));
  return res.json();
}

export async function apiDelete<T>(path: string): Promise<T> {
  const { token } = useAuthStore.getState();

  const res = await fetch(`${API_BASE}${path}`, {
    method: "DELETE",
    credentials: "include",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

  if (!res.ok) throw new Error(await safeReadError(res));
  return res.json();
}
