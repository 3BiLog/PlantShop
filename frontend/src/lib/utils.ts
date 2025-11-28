import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useAuthStore } from "./store";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Helper đọc lỗi
async function safeReadError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    return data?.message || data?.error || res.statusText;
  } catch {
    return res.statusText;
  }
}

// =========================
// 🔥 HÀM REQUEST CHUNG
// =========================
async function request<T>(
  method: string,
  path: string,
  body?: any,
  extraOptions: RequestInit = {}
): Promise<T> {
  const { token } = useAuthStore.getState();

  const isFormData = body instanceof FormData;

  const headers: HeadersInit = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(!isFormData && body ? { "Content-Type": "application/json" } : {}),
    ...(extraOptions.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: "include",
    headers,
    body: body
      ? isFormData
        ? body // FormData giữ nguyên
        : JSON.stringify(body)
      : undefined,
    ...extraOptions,
  });

  if (!res.ok) {
    throw new Error(await safeReadError(res));
  }

  return res.json();
}

// src/lib/utils.ts
export const getImageUrl = (path: string) => {
  if (!path) return "/placeholder-plant.jpg";
  // nếu path đã có http thì trả về luôn
  if (path.startsWith("http")) return path;
  return `http://localhost:5000${path}`;
};

// =========================
// 🔥 EXPORT HÀM API
// =========================

export function apiGet<T>(path: string, options: RequestInit = {}) {
  return request<T>("GET", path, undefined, options);
}

export function apiPost<T>(
  path: string,
  body?: any,
  options: RequestInit = {}
) {
  return request<T>("POST", path, body, options);
}

export function apiPut<T>(path: string, body?: any, options: RequestInit = {}) {
  return request<T>("PUT", path, body, options);
}

export function apiDelete<T>(path: string, options: RequestInit = {}) {
  return request<T>("DELETE", path, undefined, options);
}
