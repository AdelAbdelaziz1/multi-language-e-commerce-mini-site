import type { Coupon } from '@/lib/pricing';
import type { Shipping } from '@/lib/schemas';

export type PaymentMethod = 'card' | 'bank' | 'cod';

/** `stripe` when a secret key is configured, otherwise the built-in demo provider. */
export type PaymentMode = 'stripe' | 'demo';

export type OrderLine = {
  productId: string;
  title: string;
  titleAr?: string;
  price: number;
  qty: number;
  colorId?: string;
  colorName?: string;
  colorNameAr?: string;
  sizeId?: string;
  sizeLabel?: string;
};

export type OrderTotals = {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
};

/** What the server builds from the cart, with prices and variants resolved server-side. */
export type OrderDraft = {
  reference: string;
  createdAt: string;
  locale: string;
  method: PaymentMethod;
  email: string;
  customerName: string;
  city: string;
  shipping: Shipping;
  lines: OrderLine[];
  coupon: Coupon | null;
  totals: OrderTotals;
};

/** The small receipt kept in an http-only cookie after a payment is settled. */
export type Receipt = {
  version: 1;
  reference: string;
  createdAt: string;
  method: PaymentMethod;
  provider: 'stripe' | 'demo' | 'manual';
  paid: boolean;
  email: string;
  customerName: string;
  city: string;
  lines: OrderLine[];
  totals: OrderTotals;
  card?: { brand: string; last4: string };
};
