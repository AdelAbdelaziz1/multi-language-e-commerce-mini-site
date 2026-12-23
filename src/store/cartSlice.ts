import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartInput, CartLine } from '@/lib/types';
import type { Coupon } from '@/lib/pricing';
import { cartLineKey } from '@/lib/variants';
import type { RootState } from './index';

export type CartState = {
  lines: CartLine[];
  coupon: Coupon | null;
};

const initialState: CartState = { lines: [], coupon: null };

/** Lines saved before variants existed have no key; rebuild it so they keep working. */
function withKey(line: CartLine): CartLine {
  return line.key ? line : { ...line, key: cartLineKey(line.id, line.colorId, line.sizeId) };
}

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    cartAdded(state, action: PayloadAction<{ product: CartInput; qty?: number }>) {
      const { product, qty = 1 } = action.payload;
      const key = cartLineKey(product.id, product.colorId, product.sizeId);
      const existing = state.lines.find((line) => line.key === key);
      if (existing) existing.qty += qty;
      else state.lines.push({ ...product, key, qty });
    },
    cartRemoved(state, action: PayloadAction<string>) {
      state.lines = state.lines.filter((line) => line.key !== action.payload);
    },
    cartQtySet(state, action: PayloadAction<{ key: string; qty: number }>) {
      const { key, qty } = action.payload;
      state.lines =
        qty <= 0
          ? state.lines.filter((line) => line.key !== key)
          : state.lines.map((line) => (line.key === key ? { ...line, qty } : line));
    },
    cartCleared(state) {
      state.lines = [];
      state.coupon = null;
    },
    couponSet(state, action: PayloadAction<Coupon | null>) {
      state.coupon = action.payload;
    },
    cartHydrated(state, action: PayloadAction<CartState>) {
      state.lines = (action.payload.lines ?? []).map(withKey);
      state.coupon = action.payload.coupon ?? null;
    },
  },
});

export const { cartAdded, cartRemoved, cartQtySet, cartCleared, couponSet, cartHydrated } =
  cartSlice.actions;

export const selectCartLines = (state: RootState) => state.cart.lines;
export const selectCartCoupon = (state: RootState) => state.cart.coupon;
export const selectCartCount = (state: RootState) =>
  state.cart.lines.reduce((sum, line) => sum + line.qty, 0);
export const selectCartSubtotal = (state: RootState) =>
  state.cart.lines.reduce((sum, line) => sum + line.price * line.qty, 0);
