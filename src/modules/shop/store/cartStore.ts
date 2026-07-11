import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getJSON, setJSON, StorageKeys } from '@/core/storage/storage';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageColor: string;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

const zustandStorage = {
  getItem: (name: string) => {
    const value = getJSON<unknown>(name, null);
    return value ? JSON.stringify(value) : null;
  },
  setItem: (name: string, value: string) => {
    setJSON(name, JSON.parse(value));
  },
  removeItem: (name: string) => {
    setJSON(name, null);
  },
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item, quantity = 1) =>
        set(state => {
          const existing = state.items.find(i => i.productId === item.productId);
          if (existing) {
            return {
              items: state.items.map(i =>
                i.productId === item.productId
                  ? { ...i, quantity: i.quantity + quantity }
                  : i,
              ),
            };
          }
          return { items: [...state.items, { ...item, quantity }] };
        }),
      removeItem: productId =>
        set(state => ({
          items: state.items.filter(i => i.productId !== productId),
        })),
      updateQuantity: (productId, quantity) =>
        set(state => ({
          items:
            quantity <= 0
              ? state.items.filter(i => i.productId !== productId)
              : state.items.map(i =>
                  i.productId === productId ? { ...i, quantity } : i,
                ),
        })),
      clearCart: () => set({ items: [] }),
      getTotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      getItemCount: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: StorageKeys.CART,
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);

interface WishlistState {
  productIds: string[];
  toggle: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      toggle: productId =>
        set(state => ({
          productIds: state.productIds.includes(productId)
            ? state.productIds.filter(id => id !== productId)
            : [...state.productIds, productId],
        })),
      isWishlisted: productId => get().productIds.includes(productId),
    }),
    {
      name: StorageKeys.WISHLIST,
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);
