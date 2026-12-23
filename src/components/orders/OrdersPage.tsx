'use client';

import { useMemo } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { money } from '@/lib/pricing';
import { readOrders, type StoredOrder } from '@/lib/orders';
import { useHydrated } from '@/hooks/useHydrated';

/**
 * Order history. The orders live in this browser's localStorage, so the list is
 * read after mount: the server renders the empty shell and nothing about the
 * stored data is part of the HTML or the hydration pass.
 */
export function OrdersPage() {
  const t = useTranslations('orders');
  const locale = useLocale();
  const hydrated = useHydrated();
  const orders: StoredOrder[] | null = useMemo(() => (hydrated ? readOrders() : null), [hydrated]);

  const dateFormat = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="mx-auto w-full max-w-[900px] px-4 py-12 sm:px-6 lg:py-16">
      <h1 className="text-3xl font-medium tracking-[0.04em] text-black sm:text-4xl">{t('title')}</h1>
      <p className="mt-3 max-w-2xl text-base text-black/70">{t('subtitle')}</p>

      {!hydrated || orders === null ? (
        <div aria-hidden="true" className="mt-10 space-y-4">
          <div className="h-28 animate-pulse rounded bg-[#F5F5F5]" />
          <div className="h-28 animate-pulse rounded bg-[#F5F5F5]" />
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-4 rounded bg-[#F5F5F5] px-6 py-16 text-center">
          <p className="text-lg font-medium text-black">{t('emptyTitle')}</p>
          <p className="max-w-md text-sm text-black/60">{t('emptyBody')}</p>
          <Link
            href="/"
            className="mt-2 flex h-12 items-center justify-center rounded bg-[#DB4444] px-8 text-base font-medium text-white transition hover:bg-[#A82F2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
          >
            {t('startShopping')}
          </Link>
        </div>
      ) : (
        <ul className="mt-10 flex flex-col gap-4">
          {orders.map((order) => (
            <li key={order.id} className="rounded border border-black/15 px-5 py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-base font-medium text-black">
                    <bdi dir="ltr">{order.id}</bdi>
                  </p>
                  <p className="text-sm text-black/60">{dateFormat.format(new Date(order.createdAt))}</p>
                </div>
                <span
                  className={`rounded px-3 py-1 text-sm font-medium ${
                    order.status === 'paid' ? 'bg-[#0a8f3c]/10 text-[#0a8f3c]' : 'bg-black/5 text-black/70'
                  }`}
                >
                  {order.status === 'paid' ? t('statusPaid') : t('statusAwaiting')}
                </span>
              </div>

              <ul className="mt-4 flex flex-col gap-2 border-t border-black/10 pt-4 text-sm text-black/80">
                {order.items.map((item, index) => (
                  <li key={`${order.id}-${index}`} className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="min-w-0">
                      <span className="line-clamp-2">{item.title}</span>
                      {item.variant && <span className="block text-xs text-black/60">{item.variant}</span>}
                    </span>
                    <span className="text-black/60" dir="ltr">
                      {item.qty} × {money(item.price)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-4">
                <span className="text-sm text-black/60">{t(`method.${order.method}`)}</span>
                <span className="text-base font-medium text-black" dir="ltr">
                  {money(order.total)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
