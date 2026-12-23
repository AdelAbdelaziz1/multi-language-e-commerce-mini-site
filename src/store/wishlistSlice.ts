import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { WishlistInput, WishlistItem } from '@/lib/types';
import type { RootState } from './index';

export type WishlistState = { items: WishlistItem[] };

const initialState: WishlistState = { items: [] };

export const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    wishlistToggled(state, action: PayloadAction<WishlistInput>) {
      const product = action.payload;
      const exists = state.items.some((item) => item.id === product.id);
      state.items = exists
        ? state.items.filter((item) => item.id !== product.id)
        : [...state.items, product];
    },
    wishlistRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    wishlistCleared(state) {
      state.items = [];
    },
    wishlistHydrated(state, action: PayloadAction<WishlistState>) {
      state.items = action.payload.items ?? [];
    },
  },
});

export const { wishlistToggled, wishlistRemoved, wishlistCleared, wishlistHydrated } =
  wishlistSlice.actions;

export const selectWishlistItems = (state: RootState) => state.wishlist.items;
export const selectWishlistCount = (state: RootState) => state.wishlist.items.length;
export const selectIsWishlisted = (id: string) => (state: RootState) =>
  state.wishlist.items.some((item) => item.id === id);
