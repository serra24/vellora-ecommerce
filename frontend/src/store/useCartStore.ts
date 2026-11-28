import { create } from "zustand";
import { CartData } from "@/types";
import { api } from "@/lib/api";

interface CartStore {
  cart: CartData | null;
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  fetchCart: () => Promise<void>;
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => Promise<void>;
}

export const useCartStore = create<CartStore>((set, get) => ({
  cart: null,
  isOpen: false,
  isLoading: false,
  error: null,

  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

  fetchCart: async () => {
    try {
      set({ isLoading: true, error: null });
      const res = await api.getCart();
      if (res?.data) {
        set({ cart: res.data });
      }
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: async (variantId: string, quantity = 1) => {
    try {
      set({ isLoading: true, error: null });
      const res = await api.addToCart(variantId, quantity);
      if (res?.data) {
        set({ cart: res.data, isOpen: true });
      }
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  updateQuantity: async (itemId: string, quantity: number) => {
    try {
      set({ isLoading: true, error: null });
      const res = await api.updateCartItem(itemId, quantity);
      if (res?.data) {
        set({ cart: res.data });
      }
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  removeItem: async (itemId: string) => {
    try {
      set({ isLoading: true, error: null });
      const res = await api.removeCartItem(itemId);
      if (res?.data) {
        set({ cart: res.data });
      }
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ isLoading: false });
    }
  },

  applyCoupon: async (code: string) => {
    try {
      set({ isLoading: true, error: null });
      const res = await api.applyCoupon(code);
      if (res?.data) {
        set({ cart: res.data });
      }
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  removeCoupon: async () => {
    try {
      set({ isLoading: true, error: null });
      const res = await api.removeCoupon();
      if (res?.data) {
        set({ cart: res.data });
      }
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ isLoading: false });
    }
  },
}));
