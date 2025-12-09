// src/lib/utils.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useAuthStore } from "./store";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const API_BASE_URL = "http://localhost:5000";



// ===== HÀM ĐỌC LỖI AN TOÀN =====
async function safeReadError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    return data?.message || data?.error || res.statusText;
  } catch {
    return res.statusText;
  }
}

// ===== HÀM REQUEST CHUNG =====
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

  const res = await fetch(`${API_BASE_URL}${path}`, {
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

// ===== GET REQUEST =====
export function apiGet<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  return request<T>("GET", path, undefined, options);
}

// ===== POST REQUEST =====
export function apiPost<T = any>(
  path: string,
  body?: any,
  options: RequestInit = {}
): Promise<T> {
  return request<T>("POST", path, body, options);
}

// ===== PUT REQUEST =====
export function apiPut<T = any>(path: string, body?: any, options: RequestInit = {}): Promise<T> {
  return request<T>("PUT", path, body, options);
}

// ===== DELETE REQUEST =====
export function apiDelete<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  return request<T>("DELETE", path, undefined, options);
}

// ===== HÀM XỬ LÝ URL HÌNH ẢNH =====
export function getImageUrl(imagePath: string): string {
  if (!imagePath) return "/placeholder-plant.jpg";

  // Nếu là URL Cloudinary hoặc HTTP
  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  // Nếu là đường dẫn local (/uploads/...)
  if (imagePath.startsWith("/")) {
    return `${API_BASE_URL}${imagePath}`;
  }

  // Nếu là đường dẫn tương đối (uploads/...)
  return `${API_BASE_URL}/${imagePath}`;
}

// ===== HÀM FORMAT TIỀN TỆ =====
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
}

// ===== HÀM FORMAT NGÀY THÁNG =====
export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("vi-VN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}
// ===== API RESPONSE INTERFACES =====
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  [key: string]: any; // For additional properties
}