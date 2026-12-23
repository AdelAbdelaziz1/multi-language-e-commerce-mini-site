import 'server-only';
import type { PaymentMode } from './types';

export const stripeEnabled = Boolean(process.env.STRIPE_SECRET_KEY);

/**
 * Card payments run through Stripe Checkout when a secret key is configured.
 * Without one the store falls back to the built-in demo provider, which shows a
 * hosted card page, validates the card and settles nothing.
 */
export function paymentMode(): PaymentMode {
  return stripeEnabled ? 'stripe' : 'demo';
}
