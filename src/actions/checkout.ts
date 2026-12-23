'use server';

import { fieldErrors, cardSchema } from '@/lib/schemas';
import { buildDraft, type CheckoutInput } from '@/lib/checkout/draft';
import { stripeEnabled } from '@/lib/payments/config';
import { createStripeSession } from '@/lib/payments/stripe';
import { cardBrand, clearDraft, readDraft, saveDraft, saveReceipt } from '@/lib/payments/receipt';
import type { Receipt } from '@/lib/payments/types';

export type CheckoutResult =
  | { ok: true; redirect: string }
  | { ok: false; fieldErrors?: Record<string, string>; message?: string };

/**
 * Starts a checkout.
 *
 * Card payments go to the provider first: Stripe Checkout when a secret key is
 * configured, otherwise the built-in demo payment page. Bank transfer and cash
 * on delivery place the order immediately and settle later.
 */
export async function startCheckout(input: CheckoutInput): Promise<CheckoutResult> {
  const built = await buildDraft(input);
  if (!built.ok) return built;

  const { draft } = built;

  if (draft.method === 'card') {
    if (stripeEnabled) {
      try {
        const url = await createStripeSession(draft);
        return { ok: true, redirect: url };
      } catch (error) {
        console.error('[checkout] could not open a Stripe session:', error);
        return { ok: false, message: 'errPayment' };
      }
    }

    await saveDraft(draft);
    return { ok: true, redirect: `/${draft.locale}/checkout/pay` };
  }

  const receipt: Receipt = {
    version: 1,
    reference: draft.reference,
    createdAt: draft.createdAt,
    method: draft.method,
    provider: 'manual',
    paid: false,
    email: draft.email,
    customerName: draft.customerName,
    city: draft.city,
    lines: draft.lines,
    totals: draft.totals,
  };
  await saveReceipt(receipt);
  return { ok: true, redirect: `/${draft.locale}/checkout/success` };
}

/**
 * Settles the built-in demo card page. The card is validated again on the
 * server, only the brand and last four digits are kept, and the amount comes
 * from the signed draft the server wrote, not from the browser.
 */
export async function confirmDemoPayment(input: unknown): Promise<CheckoutResult> {
  const parsed = cardSchema.safeParse(input);
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(cardSchema, input) };

  const draft = await readDraft();
  if (!draft) return { ok: false, message: 'errSessionExpired' };

  const digits = parsed.data.number;
  await saveReceipt({
    version: 1,
    reference: draft.reference,
    createdAt: draft.createdAt,
    method: draft.method,
    provider: 'demo',
    paid: true,
    email: draft.email,
    customerName: draft.customerName,
    city: draft.city,
    lines: draft.lines,
    totals: draft.totals,
    card: { brand: cardBrand(digits), last4: digits.slice(-4) },
  });
  await clearDraft();

  return { ok: true, redirect: `/${draft.locale}/checkout/success` };
}
