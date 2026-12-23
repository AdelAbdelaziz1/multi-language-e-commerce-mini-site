'use client';

import { useEffect, useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { money } from '@/lib/pricing';
import { saveOrder } from '@/lib/orders';
import type { PaymentMethod } from '@/lib/payments/types';
import { useAppDispatch } from '@/store/hooks';
import { cartCleared } from '@/store/cartSlice';
import { useHydrated } from '@/hooks/useHydrated';

const CLEARED_KEY = 'exclusive:last-cleared-order';

export type ConfirmationView = {
  reference: string;
  createdAt: string;
  paid: boolean;
  method: PaymentMethod;
  provider: 'stripe' | 'demo' | 'manual';
  email: string;
  customerName: string;
  total: number;
  currency: string;
  card?: { brand: string; last4: string };
  lines: { title: string; qty: number; price: number; variant?: string }[];
};

/**
 * Shown once the payment is settled. It clears the cart and writes the order to
 * the browser's history here, not on the server, so the confirmation is the only
 * place that can do it and it happens exactly once per reference.
 */
export function OrderConfirmation({ view }: { view: ConfirmationView }) {
  const t = useTranslations('checkout');
  const tOrders = useTranslations('orders');
  const locale = useLocale();
  const dispatch = useAppDispatch();
  const saved = useRef(false);
  // Wait for the store to finish reading its saved state, otherwise the clear
  // would be overwritten by the hydration that runs just after it.
  const hydrated = useHydrated();

  useEffect(() => {
    if (!hydrated || saved.current) return;
    saved.current = true;

    // A reload or the Back button shows this page again; only the first visit
    // for an order may empty the cart, or a newer cart would be lost.
    let alreadyCleared = false;
    try {
      alreadyCleared = window.localStorage.getItem(CLEARED_KEY) === view.reference;
      window.localStorage.setItem(CLEARED_KEY, view.reference);
    } catch {
      /* storage blocked: the cart is not persisted either */
    }
    if (alreadyCleared) return;

    dispatch(cartCleared());
    saveOrder({
      id: view.reference,
      createdAt: view.createdAt,
      status: view.paid ? 'paid' : 'awaiting_payment',
      method: view.method,
      provider: view.provider,
      card: view.card,
      total: view.total,
      currency: view.currency,
      items: view.lines.map((line) => ({
        productId: '',
        title: line.title,
        qty: line.qty,
        price: line.price,
        variant: line.variant,
      })),
    });
  }, [dispatch, hydrated, view]);

  const date = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(view.createdAt));

  return (
    <div className="mx-auto w-full max-w-[760px] px-4 py-16 sm:px-6">
      <div role="status" className="flex flex-col items-center gap-4 rounded bg-[#F5F5F5] px-6 py-12 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-[#DB4444] text-white">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12 5 5 9-10" />
          </svg>
        </span>
        <h1 className="text-2xl font-medium tracking-[0.04em] text-black sm:text-3xl">
          {view.paid ? t('thankYou') : t('orderRecorded')}
        </h1>
        <p className="text-base text-black/70">
          {t('orderLine', { id: view.reference, count: view.lines.reduce((sum, line) => sum + line.qty, 0), total: money(view.total) })}
        </p>
        <p className="text-sm text-black/60">{date}</p>
      </div>

      <dl className="mt-8 divide-y divide-black/15 rounded border border-black/15 px-6">
        {view.lines.map((line, index) => (
          <div key={`${line.title}-${index}`} className="flex flex-wrap items-start justify-between gap-3 py-4">
            <dt className="min-w-0 flex-1 text-base text-black">
              <span className="line-clamp-2">{line.title}</span>
              {line.variant && <span className="block text-sm text-black/60">{line.variant}</span>}
            </dt>
            <dd className="text-sm text-black/60" dir="ltr">
              {line.qty} × {money(line.price)}
            </dd>
          </div>
        ))}
        <div className="flex items-center justify-between py-4 font-medium text-black">
          <dt>{t('total')}</dt>
          <dd dir="ltr">{money(view.total)}</dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-col gap-2 text-sm text-black/70">
        <p>{t('confirmationSent', { email: view.email })}</p>
        {view.method === 'cod' && <p>{t('payCod')}</p>}
        {view.method === 'bank' && <p>{t('payBank')}</p>}
        {view.method === 'card' && view.card && (
          <p>
            {view.provider === 'stripe'
              ? t('paidWithStripe', { brand: view.card.brand, last4: view.card.last4 })
              : t('paidWithDemoCard', { brand: view.card.brand, last4: view.card.last4 })}
          </p>
        )}
        {view.method === 'card' && !view.card && view.paid && <p>{t('paidWithCard')}</p>}
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href="/orders"
          className="flex h-12 items-center justify-center rounded bg-[#DB4444] px-8 text-base font-medium text-white transition hover:bg-[#A82F2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
        >
          {tOrders('viewOrders')}
        </Link>
        <Link
          href="/"
          className="flex h-12 items-center justify-center rounded border border-black/50 px-8 text-base font-medium text-black transition hover:border-[#DB4444] hover:text-[#DB4444] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
        >
          {t('continueShopping')}
        </Link>
      </div>
    </div>
  );
}
