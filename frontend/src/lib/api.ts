// src/lib/api.ts
import { useAuthStore } from "./store";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Helper đọc lỗi đẹp
async function safeReadError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    return data?.message || data?.error || res.statusText;
  } catch {
    return res.statusText;
  }
}

// GET
export async function apiGet<T>(path: string): Promise<T> {
  const { token } = useAuthStore.getState();
  const res = await fetch(`${API_BASE}${path}`, {
    method: "GET",
    credentials: "include",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!res.ok) throw new Error(await safeReadError(res));
  return res.json();
}

// POST
export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const { token } = useAuthStore.getState();
  const isFormData = body instanceof FormData;

  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    credentials: "include",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    },
    body: isFormData
      ? body
      : body !== undefined
      ? JSON.stringify(body)
      : undefined,
  });

  if (!res.ok) throw new Error(await safeReadError(res));
  return res.json();
}

// PUT
export async function apiPut<T>(path: string, body?: unknown): Promise<T> {
  const { token } = useAuthStore.getState();
  const isFormData = body instanceof FormData;

  const res = await fetch(`${API_BASE}${path}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    },
    body: isFormData
      ? body
      : body !== undefined
      ? JSON.stringify(body)
      : undefined,
  });

  if (!res.ok) throw new Error(await safeReadError(res));
  return res.json();
}

// DELETE
export async function apiDelete<T = void>(path: string): Promise<T> {
  const { token } = useAuthStore.getState();
  const res = await fetch(`${API_BASE}${path}`, {
    method: "DELETE",
    credentials: "include",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!res.ok) throw new Error(await safeReadError(res));
  return res.json();
}
