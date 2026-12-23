'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { localName } from '@/lib/localize';
import { Link } from '@/i18n/navigation';
import type { CartLine } from '@/lib/types';
import { computeTotals, DEMO_COUPONS, FREE_SHIPPING_FROM, money } from '@/lib/pricing';
import type { CartInput } from '@/lib/types';
import type { Coupon } from '@/lib/pricing';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  cartAdded,
  cartCleared,
  cartQtySet,
  cartRemoved,
  couponSet,
  selectCartCoupon,
  selectCartLines,
  selectCartSubtotal,
} from '@/store/cartSlice';
import { useHydrated } from '@/hooks/useHydrated';
import { QuantityStepper } from './QuantityStepper';

const outlineBtn =
  'rounded border border-black/50 px-8 py-4 text-base font-medium text-black transition hover:border-[#DB4444] hover:bg-[#DB4444] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/50 disabled:hover:bg-transparent disabled:hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]';

const redBtn =
  'flex h-14 items-center justify-center gap-2 rounded bg-[#DB4444] px-12 text-base font-medium text-white transition hover:bg-[#A82F2F] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]';

const rowCls =
  'grid grid-cols-2 items-center gap-x-4 gap-y-4 rounded bg-white px-4 py-5 shadow-[0_1px_13px_rgba(0,0,0,0.05)] md:grid-cols-[minmax(0,2.2fr)_1fr_1fr_1fr] md:px-10';

export function CartPage() {
  const t = useTranslations('cart');
  const locale = useLocale();
  const dispatch = useAppDispatch();
  const lines = useAppSelector(selectCartLines);
  const subtotal = useAppSelector(selectCartSubtotal);
  const coupon = useAppSelector(selectCartCoupon);
  const setQty = (key: string, qty: number) => dispatch(cartQtySet({ key, qty }));
  const remove = (key: string) => dispatch(cartRemoved(key));
  const add = (product: CartInput, qty?: number) => dispatch(cartAdded({ product, qty }));
  const clear = () => dispatch(cartCleared());
  const setCoupon = (next: Coupon | null) => dispatch(couponSet(next));
  const hydrated = useHydrated();

  const [undo, setUndo] = useState<CartLine | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [confirmClear, setConfirmClear] = useState(false);
  const clearTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [code, setCode] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(
    () => () => {
      clearTimeout(undoTimer.current);
      clearTimeout(clearTimer.current);
    },
    [],
  );

  const handleRemove = (line: CartLine) => {
    remove(line.key);
    clearTimeout(undoTimer.current);
    setUndo(line);
    undoTimer.current = setTimeout(() => setUndo(null), 5000);
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      clearTimer.current = setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    clear();
    setConfirmClear(false);
  };

  const applyCoupon = (event: FormEvent) => {
    event.preventDefault();
    const value = code.trim().toUpperCase();
    if (!value) {
      setCouponMsg({ ok: false, text: t('couponEmpty') });
      return;
    }
    const percent = DEMO_COUPONS[value] ?? null;
    if (percent == null) {
      setCoupon(null);
      setCouponMsg({ ok: false, text: t('couponInvalid') });
      return;
    }
    setCoupon({ code: value, percent });
    setCode('');
    setCouponMsg({ ok: true, text: t('couponApplied', { code: value, percent }) });
  };

  const { discount, shipping, total } = computeTotals(subtotal, coupon);
  const itemCount = useMemo(() => lines.reduce((sum, line) => sum + line.qty, 0), [lines]);

  return (
    <div className="mx-auto w-full max-w-[1170px] px-4 pb-16 pt-6 sm:px-6 lg:pb-[140px] xl:px-0">
      <nav aria-label={t('breadcrumb')} className="text-sm">
        <ol className="flex items-center gap-3">
          <li>
            <Link href="/" className="text-black/60 hover:text-black hover:underline">
              {t('home')}
            </Link>
          </li>
          <li aria-hidden="true" className="text-black/60">
            /
          </li>
          <li aria-current="page" className="text-black">
            {t('breadcrumb')}
          </li>
        </ol>
      </nav>

      <h1 className="sr-only">{t('title')}</h1>

      {!hydrated ? (
        <div aria-hidden="true" className="mt-10 animate-pulse space-y-6 sm:mt-20">
          <div className="h-[72px] rounded bg-[#F5F5F5]" />
          <div className="h-[102px] rounded bg-[#F5F5F5]" />
          <div className="h-[102px] rounded bg-[#F5F5F5]" />
        </div>
      ) : lines.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-4 rounded bg-[#F5F5F5] px-6 py-20 text-center sm:mt-20">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-12 text-black/60" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          <p className="text-lg font-medium text-black">{t('emptyTitle')}</p>
          <p className="max-w-sm text-sm text-black/60">{t('emptyHint')}</p>
          <Link href="/" className={redBtn}>
            {t('returnToShop')}
          </Link>
          {undo && (
            <button
              type="button"
              onClick={() => {
                add(undo, undo.qty);
                setUndo(null);
              }}
              className="text-sm font-medium text-[#DB4444] underline underline-offset-4"
            >
              {t('undo')}
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mt-10 flex flex-col gap-6 sm:mt-20 sm:gap-10">
            <div
              aria-hidden="true"
              className="hidden grid-cols-[minmax(0,2.2fr)_1fr_1fr_1fr] rounded bg-white px-10 py-6 text-base text-black shadow-[0_1px_13px_rgba(0,0,0,0.05)] md:grid"
            >
              <span>{t('colProduct')}</span>
              <span>{t('colPrice')}</span>
              <span>{t('colQuantity')}</span>
              <span>{t('colSubtotal')}</span>
            </div>

            <ul className="flex flex-col gap-6 sm:gap-10">
              {lines.map((line) => (
                <li key={line.key} className={rowCls}>
                  <div className="col-span-2 flex items-center gap-5 md:col-span-1">
                    <div className="relative size-[54px] shrink-0">
                      <Image src={line.image} alt="" width={54} height={54} className="size-[54px] object-contain" />
                      <button
                        type="button"
                        onClick={() => handleRemove(line)}
                        aria-label={t('removeLabel', { name: localName(line, locale) })}
                        className="absolute -start-3 -top-3 grid size-6 place-items-center rounded-full bg-[#DB4444] text-white transition hover:bg-[#b83535] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                          <path d="M6 6l12 12M18 6 6 18" />
                        </svg>
                      </button>
                    </div>
                    <div className="min-w-0">
                      <Link href={`/product/${line.id}`} className="line-clamp-2 text-base text-black hover:underline">
                        {localName(line, locale)}
                      </Link>
                      {(line.colorName || line.sizeLabel) && (
                        <p className="mt-1 text-sm text-black/60">
                          {[locale === 'ar' ? line.colorNameAr ?? line.colorName : line.colorName, line.sizeLabel]
                            .filter(Boolean)
                            .join(' / ')}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="text-base text-black">
                    <span className="mb-1 block text-xs text-black/60 md:hidden">{t('colPrice')}</span>
                    <span dir="ltr">{money(line.price)}</span>
                  </p>

                  <div>
                    <span className="mb-1 block text-xs text-black/60 md:hidden">{t('colQuantity')}</span>
                    <QuantityStepper value={line.qty} label={localName(line, locale)} onChange={(next) => setQty(line.key, next)} />
                  </div>

                  <p className="col-span-2 text-base text-black md:col-span-1">
                    <span className="mb-1 block text-xs text-black/60 md:hidden">{t('colSubtotal')}</span>
                    <span dir="ltr">{money(line.price * line.qty)}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div role="status" aria-live="polite" className="mt-4 min-h-6">
            {undo && (
              <p className="flex flex-wrap items-center gap-3 text-sm text-black/70">
                {t('removed', { name: localName(undo, locale) })}
                <button
                  type="button"
                  onClick={() => {
                    add(undo, undo.qty);
                    setUndo(null);
                  }}
                  className="font-medium text-[#DB4444] underline underline-offset-4"
                >
                  {t('undo')}
                </button>
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <Link href="/" className={outlineBtn}>
              {t('returnToShop')}
            </Link>
            <button type="button" onClick={handleClear} className={outlineBtn}>
              {confirmClear ? t('confirmClear') : t('clearCart')}
            </button>
          </div>

          <div className="mt-12 flex flex-col gap-10 lg:mt-20 lg:flex-row lg:justify-between lg:gap-[173px]">
            <form onSubmit={applyCoupon} noValidate className="flex w-full flex-col gap-2 lg:max-w-[527px]">
              <div className="flex flex-col gap-4 sm:flex-row">
                <label htmlFor="coupon" className="sr-only">
                  {t('couponPlaceholder')}
                </label>
                <input
                  id="coupon"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder={t('couponPlaceholder')}
                  autoComplete="off"
                  aria-describedby="coupon-msg"
                  className="h-14 min-w-0 flex-1 rounded border border-black bg-transparent px-6 text-base text-black placeholder:text-black/60 focus:border-[#DB4444] focus:outline-none sm:max-w-[300px]"
                />
                <button type="submit" className={`${redBtn} sm:px-8`}>
                  {t('applyCoupon')}
                </button>
              </div>
              <p
                id="coupon-msg"
                role="status"
                className={'min-h-5 text-sm ' + (couponMsg?.ok ? 'text-[#0a8f3c]' : 'text-[#DB4444]')}
              >
                {couponMsg?.text}
              </p>
            </form>

            <section aria-labelledby="cart-total-title" className="w-full rounded border-[1.5px] border-black px-6 py-8 lg:max-w-[470px]">
              <h2 id="cart-total-title" className="text-xl font-medium text-black">
                {t('cartTotal')}
              </h2>

              <dl className="mt-6 text-base text-black">
                <div className="flex justify-between border-b border-black/40 py-4">
                  <dt>{t('subtotal')}:</dt>
                  <dd dir="ltr">{money(subtotal)}</dd>
                </div>
                {coupon && (
                  <div className="flex justify-between border-b border-black/40 py-4 text-[#0a8f3c]">
                    <dt className="flex items-center gap-2">
                      {t('discount', { code: coupon.code })}
                      <button
                        type="button"
                        onClick={() => {
                          setCoupon(null);
                          setCouponMsg(null);
                        }}
                        className="text-xs underline underline-offset-2"
                      >
                        {t('removeDiscount')}
                      </button>
                    </dt>
                    <dd dir="ltr">-{money(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between border-b border-black/40 py-4">
                  <dt>{t('shipping')}:</dt>
                  <dd>{shipping === 0 ? t('free') : <span dir="ltr">{money(shipping)}</span>}</dd>
                </div>
                <div className="flex justify-between py-4 font-medium">
                  <dt>{t('total')}:</dt>
                  <dd dir="ltr">{money(total)}</dd>
                </div>
              </dl>

              {shipping > 0 && (
                <p className="mb-2 text-xs text-black/60">
                  {t('freeShippingHint', { amount: money(FREE_SHIPPING_FROM - (subtotal - discount)) })}
                </p>
              )}

              <div className="mt-2 flex justify-center">
                <Link href="/checkout" className={`${redBtn} w-full sm:w-auto sm:min-w-[260px]`}>
                  {t('proceed')}
                </Link>
              </div>

              <p className="mt-3 text-center text-xs text-black/60">{t('itemsInCart', { count: itemCount })}</p>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
