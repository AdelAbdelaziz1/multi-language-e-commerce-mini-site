/** Shared pricing rules for the cart and the checkout, so both show the same numbers. */

export const FREE_SHIPPING_FROM = 140;
export const SHIPPING_FEE = 15;

/** Demo coupons: there is no coupon service behind this yet. */
export const DEMO_COUPONS: Record<string, number> = { SAVE10: 10, WELCOME20: 20 };

export type Coupon = { code: string; percent: number };

export const money = (n: number) => `$${Number.isInteger(n) ? n : Number(n.toFixed(2))}`;

export function computeTotals(subtotal: number, coupon: Coupon | null) {
  const discount = coupon ? (subtotal * coupon.percent) / 100 : 0;
  const shipping = subtotal === 0 || subtotal - discount >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
