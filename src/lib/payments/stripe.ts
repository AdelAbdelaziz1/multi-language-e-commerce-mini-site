import 'server-only';
import { SITE_URL } from '@/lib/site';
import type { OrderDraft } from './types';

/**
 * Stripe Checkout over the REST API.
 *
 * No SDK: the store only needs two calls (create a session, read it back), and
 * a form-encoded fetch keeps the bundle and the dependency list unchanged.
 * Everything runs in test mode until a live key is configured.
 */

const API = 'https://api.stripe.com/v1';

function key() {
  const value = process.env.STRIPE_SECRET_KEY;
  if (!value) throw new Error('STRIPE_SECRET_KEY is not set');
  return value;
}

async function call<T>(path: string, init: { method: 'GET' | 'POST'; body?: URLSearchParams }): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    method: init.method,
    headers: {
      Authorization: `Bearer ${key()}`,
      ...(init.body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body: init.body?.toString(),
    signal: AbortSignal.timeout(12_000),
    cache: 'no-store',
  });

  const payload = (await response.json().catch(() => null)) as
    | (T & { error?: { message?: string } })
    | null;

  if (!response.ok || !payload) {
    throw new Error(payload?.error?.message ?? `Stripe request failed (${response.status})`);
  }

  return payload;
}

export function stripeCheckoutUrls(locale: string) {
  return {
    success: `${SITE_URL}/${locale}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel: `${SITE_URL}/${locale}/checkout?cancelled=1`,
  };
}

/** One-off coupon for the cart discount, so Stripe's total matches ours. */
async function discountCoupon(draft: OrderDraft) {
  const body = new URLSearchParams({
    amount_off: String(Math.round(draft.totals.discount * 100)),
    currency: 'usd',
    duration: 'once',
    name: draft.coupon?.code ?? 'Discount',
  });
  const coupon = await call<{ id: string }>('/coupons', { method: 'POST', body });
  return coupon.id;
}

export async function createStripeSession(draft: OrderDraft): Promise<string> {
  const body = new URLSearchParams({
    mode: 'payment',
    success_url: stripeCheckoutUrls(draft.locale).success,
    cancel_url: stripeCheckoutUrls(draft.locale).cancel,
    customer_email: draft.email,
    client_reference_id: draft.reference,
    'metadata[reference]': draft.reference,
    'metadata[locale]': draft.locale,
    'metadata[method]': draft.method,
  });

  draft.lines.forEach((line, index) => {
    const variant = [line.colorName, line.sizeLabel].filter(Boolean).join(' / ');
    body.set(`line_items[${index}][quantity]`, String(line.qty));
    body.set(`line_items[${index}][price_data][currency]`, 'usd');
    body.set(`line_items[${index}][price_data][unit_amount]`, String(Math.round(line.price * 100)));
    body.set(
      `line_items[${index}][price_data][product_data][name]`,
      variant ? `${line.title} (${variant})` : line.title,
    );
  });

  if (draft.totals.shipping > 0) {
    const index = draft.lines.length;
    body.set(`line_items[${index}][quantity]`, '1');
    body.set(`line_items[${index}][price_data][currency]`, 'usd');
    body.set(`line_items[${index}][price_data][unit_amount]`, String(Math.round(draft.totals.shipping * 100)));
    body.set(`line_items[${index}][price_data][product_data][name]`, 'Shipping');
  }

  if (draft.totals.discount > 0) {
    const coupon = await discountCoupon(draft);
    body.set('discounts[0][coupon]', coupon);
  }

  const session = await call<{ url: string }>('/checkout/sessions', { method: 'POST', body });
  return session.url;
}

export type StripeSessionResult = {
  paid: boolean;
  reference: string;
  total: number;
  currency: string;
  email?: string;
  items: { name: string; qty: number; amount: number }[];
};

/** Reads a session back. Stripe is the source of truth for whether it was paid. */
export async function readStripeSession(sessionId: string): Promise<StripeSessionResult> {
  const session = await call<{
    payment_status: string;
    amount_total: number;
    currency: string;
    customer_details?: { email?: string | null } | null;
    metadata?: { reference?: string } | null;
    line_items?: { data: { description?: string | null; quantity?: number | null; amount_total?: number }[] };
  }>(`/checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=line_items`, { method: 'GET' });

  return {
    paid: session.payment_status === 'paid',
    reference: session.metadata?.reference ?? '',
    total: session.amount_total / 100,
    currency: session.currency.toUpperCase(),
    email: session.customer_details?.email ?? undefined,
    items: (session.line_items?.data ?? []).map((item) => ({
      name: item.description ?? 'Item',
      qty: item.quantity ?? 1,
      amount: (item.amount_total ?? 0) / 100,
    })),
  };
}
