import type { Category, Product, ProductInput } from "./types";
import type { AuthResponse } from "./auth";
import { getToken } from "./auth";

const BASE_URL = "http://localhost:3001";

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const isAuthRequest = path.startsWith("/auth/");
  const token = isAuthRequest ? null : getToken();

  const headers = new Headers(options?.headers);

  if (options?.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Error ${res.status}`;

    try {
      const body = await res.json();
      const m = body.message?.message ?? body.message;
      message = Array.isArray(m) ? m.join(", ") : String(m);
    } catch {
      // Gunakan pesan bawaan jika respons bukan JSON.
    }

    if (res.status === 401 && !isAuthRequest) {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

interface ProductFilter {
  search?: string;
  categoryId?: string;
  lowStock?: boolean;
}

export const api = {
  generateProductDraft: (prompt: string) =>
    request<{ name: string; description: string }>("/ai/product-draft", {
      method: "POST",
      body: JSON.stringify({ prompt }),
    }),

   register: (data: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getCategories: () => request<Category[]>("/categories"),

  createCategory: (name: string) =>
    request<Category>("/categories", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),

  deleteCategory: (id: string) =>
    request<void>(`/categories/${id}`, { method: "DELETE" }),

  getProducts: (f: ProductFilter) => {
    const params = new URLSearchParams();

    if (f.search) params.set("search", f.search);
    if (f.categoryId) params.set("categoryId", f.categoryId);
    if (f.lowStock) params.set("lowStock", "true");

    const qs = params.toString();

    return request<Product[]>(`/products${qs ? `?${qs}` : ""}`);
  },

  createProduct: (data: ProductInput) =>
    request<Product>("/products", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateProduct: (id: string, data: ProductInput) =>
    request<Product>(`/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteProduct: (id: string) =>
    request<void>(`/products/${id}`, { method: "DELETE" }),
};
