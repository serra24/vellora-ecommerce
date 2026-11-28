import { CartData, Category, ProductDetail, ProductListItem } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
}

export async function fetchAPI<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const url = `${API_BASE}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  // Read auth token from localStorage if available in browser
  const token = typeof window !== "undefined" ? localStorage.getItem("vellora_access_token") : null;
  const sessionId = typeof window !== "undefined" ? localStorage.getItem("vellora_session_id") : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  if (sessionId) {
    headers["X-Session-ID"] = sessionId;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMsg = data?.error?.message || data?.message || "An error occurred during API request";
    throw new Error(errorMsg);
  }

  return data as T;
}

// Typed API Client methods
export const api = {
  // Products & Catalog
  getProducts: (params: string = "") =>
    fetchAPI<{ success: boolean; count: number; results: ProductListItem[] }>(`/products/${params}`),

  getProduct: (slug: string) =>
    fetchAPI<ProductDetail>(`/products/${slug}/`),

  getRelatedProducts: (slug: string) =>
    fetchAPI<ProductListItem[]>(`/products/${slug}/related/`),

  getCategories: () =>
    fetchAPI<Category[]>("/categories/"),

  getAutocomplete: (query: string) =>
    fetchAPI<{ success: boolean; data: { products: { name: string; slug: string; base_price: string }[]; categories: { name: string; slug: string }[] } }>(
      `/search/autocomplete/?q=${encodeURIComponent(query)}`
    ),

  // Cart
  getCart: () =>
    fetchAPI<{ success: boolean; data: CartData }>("/cart/"),

  addToCart: (variantId: string, quantity: number = 1) =>
    fetchAPI<{ success: boolean; message: string; data: CartData }>("/cart/items/", {
      method: "POST",
      body: JSON.stringify({ variant_id: variantId, quantity }),
    }),

  updateCartItem: (itemId: string, quantity: number) =>
    fetchAPI<{ success: boolean; message: string; data: CartData }>(`/cart/items/${itemId}/`, {
      method: "PATCH",
      body: JSON.stringify({ quantity }),
    }),

  removeCartItem: (itemId: string) =>
    fetchAPI<{ success: boolean; message: string; data: CartData }>(`/cart/items/${itemId}/`, {
      method: "DELETE",
    }),

  applyCoupon: (code: string) =>
    fetchAPI<{ success: boolean; message: string; data: CartData }>("/cart/apply-coupon/", {
      method: "POST",
      body: JSON.stringify({ code }),
    }),

  removeCoupon: () =>
    fetchAPI<{ success: boolean; message: string; data: CartData }>("/cart/remove-coupon/", {
      method: "DELETE",
    }),
};
