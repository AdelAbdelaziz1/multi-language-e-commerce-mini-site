'use client';

import Image from 'next/image';
import { useEffect, useState, useTransition, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { localName } from '@/lib/localize';
import { shippingSchema, type Shipping } from '@/lib/schemas';
import { Link } from '@/i18n/navigation';
import { computeTotals, DEMO_COUPONS, money, type Coupon } from '@/lib/pricing';
import { startCheckout } from '@/actions/checkout';
import type { PaymentMethod, PaymentMode } from '@/lib/payments/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  couponSet,
  selectCartCoupon,
  selectCartLines,
  selectCartSubtotal,
} from '@/store/cartSlice';
import { useHydrated } from '@/hooks/useHydrated';
import { STORAGE_KEYS } from '@/lib/storage-keys';

const SAVED_KEY = STORAGE_KEYS.billing;
const EMPTY: Shipping = {
  firstName: '',
  company: '',
  street: '',
  apartment: '',
  city: '',
  phone: '',
  email: '',
};

const inputCls =
  'h-[50px] w-full rounded bg-[#F5F5F5] px-4 text-base text-black transition focus:outline-none focus:ring-2 focus:ring-[#DB4444]/60';

const radioCls =
  'size-6 shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-black checked:bg-[radial-gradient(circle,#000_45%,transparent_50%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]';

const redBtn =
  'flex h-14 items-center justify-center gap-2 rounded bg-[#DB4444] text-base font-medium text-[#FAFAFA] transition hover:bg-[#A82F2F] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]';

/** Payment marks from Figma frame 836: 42x28 each, 8px apart. */
const BANK_LOGOS = [
  { name: 'bkash', src: '/images/payments/bkash.png' },
  { name: 'visa', src: '/images/payments/visa.png' },
  { name: 'mastercard', src: '/images/payments/mastercard.png' },
  { name: 'nagad', src: '/images/payments/nagad.png' },
] as const;

const CARD_LOGOS = [
  { name: 'visa', src: '/images/payments/visa.png' },
  { name: 'mastercard', src: '/images/payments/mastercard.png' },
] as const;

export function CheckoutPage({ paymentMode }: { paymentMode: PaymentMode }) {
  const t = useTranslations('checkout');
  const dispatch = useAppDispatch();
  const lines = useAppSelector(selectCartLines);
  const subtotal = useAppSelector(selectCartSubtotal);
  const coupon = useAppSelector(selectCartCoupon);
  const setCoupon = (next: Coupon | null) => dispatch(couponSet(next));
  const hydrated = useHydrated();

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setError,
    formState: { errors },
  } = useForm<Shipping>({ resolver: zodResolver(shippingSchema), defaultValues: EMPTY });
  const [step, setStep] = useState<1 | 2>(1);
  const locale = useLocale();
  const [save, setSave] = useState(true);
  const [payment, setPayment] = useState<PaymentMethod>('card');
  const [code, setCode] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      if (raw) reset({ ...EMPTY, ...(JSON.parse(raw) as Partial<Shipping>) });
    } catch {
      /* ignore a broken saved value */
    }
  }, [reset]);

  const toReview = handleSubmit(() => {
    setStep(2);
    window.scrollTo({ top: 0 });
  });

  const applyCoupon = (event: FormEvent) => {
    event.preventDefault();
    const value = code.trim().toUpperCase();
    if (!value) {
      setCouponMsg({ ok: false, text: t('couponEmpty') });
      return;
    }
    const percent = DEMO_COUPONS[value] ?? null;
    if (percent == null) {
      setCouponMsg({ ok: false, text: t('couponInvalid') });
      return;
    }
    setCoupon({ code: value, percent } satisfies Coupon);
    setCode('');
    setCouponMsg({ ok: true, text: t('couponApplied', { code: value, percent }) });
  };

  const placeOrder = () => {
    // The shipping form is hidden on step 2, so validate again before sending:
    // a parse error here would otherwise swallow the click with no feedback.
    const parsed = shippingSchema.safeParse(getValues());
    if (!parsed.success) {
      setStep(1);
      return;
    }
    const fields = parsed.data;
    try {
      if (save) {
        localStorage.setItem(SAVED_KEY, JSON.stringify(fields));
      } else {
        localStorage.removeItem(SAVED_KEY);
      }
    } catch {
      /* storage can be unavailable; the order still goes through */
    }

    setBanner(null);
    startTransition(async () => {
      // The server re-prices and re-validates everything; this only says what
      // the shopper wants.
      const result = await startCheckout({
        locale,
        method: payment,
        shipping: fields,
        couponCode: coupon?.code ?? null,
        lines: lines.map((line) => ({
          productId: line.id,
          qty: line.qty,
          colorId: line.colorId ?? null,
          sizeId: line.sizeId ?? null,
        })),
      });

      if (result.ok) {
        window.location.assign(result.redirect);
        return;
      }

      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          setError(field as keyof Shipping, { message });
        }
        setStep(1);
        return;
      }

      setBanner(result.message ?? 'errPayment');
    });
  };

  const totals = computeTotals(subtotal, coupon);

  return (
    <div className="mx-auto w-full max-w-[1170px] px-4 pb-16 pt-6 sm:px-6 lg:pb-[140px] xl:px-0">
      <nav aria-label={t('breadcrumbCheckout')} className="text-sm">
        <ol className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <li className="flex items-center gap-3">
            <Link href="/account" className="text-black/60 hover:text-black hover:underline">
              {t('breadcrumbAccount')}
            </Link>
            <span aria-hidden="true" className="text-black/60">/</span>
          </li>
          <li className="flex items-center gap-3">
            <Link href="/account" className="text-black/60 hover:text-black hover:underline">
              {t('breadcrumbMyAccount')}
            </Link>
            <span aria-hidden="true" className="text-black/60">/</span>
          </li>
          <li className="flex items-center gap-3">
            <Link href="/" className="text-black/60 hover:text-black hover:underline">
              {t('breadcrumbProduct')}
            </Link>
            <span aria-hidden="true" className="text-black/60">/</span>
          </li>
          <li className="flex items-center gap-3">
            <Link href="/cart" className="text-black/60 hover:text-black hover:underline">
              {t('breadcrumbViewCart')}
            </Link>
            <span aria-hidden="true" className="text-black/60">/</span>
          </li>
          <li aria-current="page" className="text-black">
            {t('breadcrumbCheckout')}
          </li>
        </ol>
      </nav>

      {!hydrated ? (
        <div aria-hidden="true" className="mt-16 grid animate-pulse gap-10 lg:grid-cols-2">
          <div className="h-96 rounded bg-[#F5F5F5]" />
          <div className="h-96 rounded bg-[#F5F5F5]" />
        </div>
      ) : lines.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-4 rounded bg-[#F5F5F5] px-6 py-20 text-center sm:mt-20">
          <p className="text-lg font-medium text-black">{t('emptyTitle')}</p>
          <p className="text-sm text-black/60">{t('emptyHint')}</p>
          <Link href="/" className={redBtn}>
            {t('returnToShop')}
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-12 sm:mt-16 lg:grid-cols-[minmax(0,470px)_minmax(0,527px)] lg:justify-between">
          <section aria-labelledby="billing-title">
            <p className="mb-4 flex gap-3 text-sm">
              <span aria-current={step === 1 ? 'step' : undefined} className={step === 1 ? 'font-semibold' : 'text-black/60'}>
                1. {t('stepShipping')}
              </span>
              <span aria-current={step === 2 ? 'step' : undefined} className={step === 2 ? 'font-semibold' : 'text-black/60'}>
                2. {t('stepReview')}
              </span>
            </p>
            <h1 id="billing-title" className="text-3xl font-medium tracking-[0.04em] text-black sm:text-4xl">
              {step === 1 ? t('shippingTitle') : t('reviewTitle')}
            </h1>

            <form id="checkout-form" onSubmit={toReview} noValidate hidden={step !== 1} className={step === 1 ? 'mt-8 flex flex-col gap-6 sm:mt-12 sm:gap-8' : ''}>
              {(
                [
                  ['firstName', t('firstName'), true, 'given-name', 'text'],
                  ['company', t('companyName'), false, 'organization', 'text'],
                  ['street', t('streetAddress'), true, 'address-line1', 'text'],
                  ['apartment', t('apartment'), false, 'address-line2', 'text'],
                  ['city', t('city'), true, 'address-level2', 'text'],
                  ['phone', t('phone'), true, 'tel', 'tel'],
                  ['email', t('email'), true, 'email', 'email'],
                ] as const
              ).map(([name, label, required, autoComplete, type]) => {
                const id = `f-${name}`;
                const error = errors[name]?.message;
                return (
                  <div key={name} className="flex w-full flex-col gap-2">
                    <label htmlFor={id} className="text-base text-black/60">
                      {label}
                      {required && (
                        <span aria-hidden="true" className="text-[#DB4444]">
                          *
                        </span>
                      )}
                    </label>
                    <input
                      id={id}
                      type={type}
                      dir={type === 'tel' || type === 'email' ? 'ltr' : undefined}
                      autoComplete={autoComplete}
                      {...register(name)}
                      aria-required={required}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? `${id}-err` : undefined}
                      className={`${inputCls} ${error ? 'ring-2 ring-[#DB4444]/60' : ''}`}
                    />
                    {error && (
                      <p id={`${id}-err`} className="text-sm text-[#DB4444]">
                        {t(error)}
                      </p>
                    )}
                  </div>
                );
              })}

              <label className="flex cursor-pointer items-start gap-4 text-base text-black">
                <input type="checkbox" checked={save} onChange={(event) => setSave(event.target.checked)} className="peer sr-only" />
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid size-6 shrink-0 place-items-center rounded border-2 border-[#DB4444] text-white transition peer-checked:bg-[#DB4444] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#DB4444] [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
                >
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                </span>
                {t('saveInfo')}
              </label>
            </form>

            {step === 2 && (
              <div className="mt-8 flex flex-col gap-4">
                <dl className="flex flex-col gap-3 rounded bg-[#F5F5F5] p-6">
                  {(
                    [
                      ['firstName', 'firstName'],
                      ['company', 'companyName'],
                      ['street', 'streetAddress'],
                      ['apartment', 'apartment'],
                      ['city', 'city'],
                      ['phone', 'phone'],
                      ['email', 'email'],
                    ] as const
                  )
                    .filter(([name]) => getValues(name))
                    .map(([name, label]) => (
                      <div key={name}>
                        <dt className="text-sm text-black/60">{t(label)}</dt>
                        <dd className="break-words">
                          <bdi>{getValues(name)}</bdi>
                        </dd>
                      </div>
                    ))}
                </dl>
                <button type="button" onClick={() => setStep(1)} className="self-start text-sm font-medium underline">
                  {t('back')}
                </button>
              </div>
            )}
          </section>

          <section aria-labelledby="summary-title" className="flex w-full flex-col gap-8 lg:max-w-[527px] lg:pt-[32px]">
            <h2 id="summary-title" className="sr-only">
              {t('orderSummary')}
            </h2>

            <ul className="flex flex-col gap-8">
              {lines.map((line) => (
                <li key={line.key} className="flex items-center gap-6">
                  <Image src={line.image} alt="" width={54} height={54} className="size-[54px] shrink-0 object-contain" />
                  <p className="min-w-0 flex-1 text-base leading-6 text-black">
                    <span className="line-clamp-2">{localName(line, locale)}</span>
                    {(line.colorName || line.sizeLabel) && (
                      <span className="block text-sm text-black/60">
                        {[locale === 'ar' ? line.colorNameAr ?? line.colorName : line.colorName, line.sizeLabel]
                          .filter(Boolean)
                          .join(' / ')}
                      </span>
                    )}
                    {line.qty > 1 && <span className="text-sm text-black/60"> x {line.qty}</span>}
                  </p>
                  <p className="shrink-0 text-base leading-6 text-black">
                    <span dir="ltr">{money(line.price * line.qty)}</span>
                  </p>
                </li>
              ))}
            </ul>

            <dl className="flex flex-col gap-4 text-base leading-6 text-black">
              <div className="flex items-center justify-between border-b border-black/40 pb-4">
                <dt>{t('subtotal')}:</dt>
                <dd dir="ltr">{money(totals.subtotal)}</dd>
              </div>
              {coupon && (
                <div className="flex items-center justify-between border-b border-black/40 pb-4 text-[#0a8f3c]">
                  <dt>{t('discount', { code: coupon.code })}</dt>
                  <dd dir="ltr">-{money(totals.discount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between border-b border-black/40 pb-4">
                <dt>{t('shipping')}:</dt>
                <dd>{totals.shipping === 0 ? t('free') : <span dir="ltr">{money(totals.shipping)}</span>}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt>{t('total')}:</dt>
                <dd dir="ltr">{money(totals.total)}</dd>
              </div>
            </dl>

            <fieldset hidden={step !== 2} className="flex flex-col gap-4 [&[hidden]]:hidden">
              <legend className="sr-only">{t('paymentMethod')}</legend>

              <label className="flex cursor-pointer items-center gap-6 text-base leading-6 text-black">
                <input type="radio" name="payment" value="bank" checked={payment === 'bank'} onChange={() => setPayment('bank')} className={radioCls} />
                <span className="flex-1">{t('bank')}</span>
                <span className="flex shrink-0 items-center gap-2" aria-hidden="true">
                  {BANK_LOGOS.map((logo) => (
                    <Image key={logo.name} src={logo.src} alt="" width={42} height={28} className="h-7 w-[42px] object-contain" />
                  ))}
                </span>
              </label>
              {payment === 'bank' && <p className="-mt-2 text-sm text-black/60">{t('bankNote')}</p>}

              <label className="flex cursor-pointer items-center gap-6 text-base leading-6 text-black">
                <input type="radio" name="payment" value="cod" checked={payment === 'cod'} onChange={() => setPayment('cod')} className={radioCls} />
                <span className="flex-1">{t('cod')}</span>
              </label>
              {payment === 'cod' && <p className="-mt-2 text-sm text-black/60">{t('codNote')}</p>}

              <label className="flex cursor-pointer items-center gap-6 text-base leading-6 text-black">
                <input type="radio" name="payment" value="card" checked={payment === 'card'} onChange={() => setPayment('card')} className={radioCls} />
                <span className="flex-1">{t('card')}</span>
                <span className="flex shrink-0 items-center gap-2" aria-hidden="true">
                  {CARD_LOGOS.map((logo) => (
                    <Image key={logo.name} src={logo.src} alt="" width={42} height={28} className="h-7 w-[42px] object-contain" />
                  ))}
                </span>
              </label>
              {payment === 'card' && (
                <p className="-mt-2 text-sm text-black/60">
                  {paymentMode === 'stripe' ? t('cardStripeNote') : t('cardDemoNote')}
                </p>
              )}
            </fieldset>

            <form onSubmit={applyCoupon} noValidate className="flex flex-col gap-2">
              <div className="flex flex-col gap-4 sm:flex-row">
                <label htmlFor="checkout-coupon" className="sr-only">
                  {t('couponPlaceholder')}
                </label>
                <input
                  id="checkout-coupon"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder={t('couponPlaceholder')}
                  autoComplete="off"
                  aria-describedby="checkout-coupon-msg"
                  className="h-14 w-full rounded border border-black bg-transparent px-6 text-base text-black placeholder:text-black/50 focus:border-[#DB4444] focus:outline-none sm:w-[300px] sm:shrink-0"
                />
                <button type="submit" className={`${redBtn} w-full sm:w-[211px]`}>
                  {t('applyCoupon')}
                </button>
              </div>
              <p
                id="checkout-coupon-msg"
                role="status"
                className={'min-h-5 text-sm ' + (couponMsg?.ok ? 'text-[#0a8f3c]' : 'text-[#DB4444]')}
              >
                {couponMsg?.text ?? (coupon ? t('couponActive', { code: coupon.code }) : '')}
              </p>
            </form>

            {Object.keys(errors).length > 0 && (
              <p role="alert" className="text-sm text-[#DB4444]">
                {t('fixFields')}
              </p>
            )}

            {banner && (
              <p role="alert" className="text-sm text-[#DB4444]">
                {t(banner)}
              </p>
            )}

            {step === 1 ? (
              <button key="next" type="submit" form="checkout-form" className={`${redBtn} w-full sm:w-[190px]`}>
                {t('continueToReview')}
              </button>
            ) : (
              <button
                key="place"
                type="button"
                onClick={placeOrder}
                disabled={pending}
                className={`${redBtn} w-full sm:w-[190px]`}
              >
                {pending ? t('processing') : payment === 'card' ? t('continueToPayment') : t('placeOrder')}
              </button>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
