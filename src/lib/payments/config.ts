import 'server-only';
import type { PaymentMode } from './types';

export const stripeEnabled = Boolean(process.env.STRIPE_SECRET_KEY);

/** Stripe when a secret key is set, otherwise the built-in demo provider. */
export function paymentMode(): PaymentMode {
  return stripeEnabled ? 'stripe' : 'demo';
}
