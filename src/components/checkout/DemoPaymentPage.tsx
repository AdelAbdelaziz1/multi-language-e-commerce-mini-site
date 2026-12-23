'use client';

import { useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Link } from '@/i18n/navigation';
import { cardSchema, type CardForm } from '@/lib/schemas';
import { money } from '@/lib/pricing';
import { confirmDemoPayment } from '@/actions/checkout';
import type { OrderDraft } from '@/lib/payments/types';

const inputCls =
  'h-[50px] w-full rounded bg-[#F5F5F5] px-4 text-base text-black transition focus:outline-none focus:ring-2 focus:ring-[#DB4444]/60';

/**
 * The built-in demo provider's hosted card page. It is the fallback when no
 * Stripe key is configured: the amount comes from the server's signed draft, the
 * card is validated with the same schema on both sides, and nothing is charged.
 */
export function DemoPaymentPage({ draft }: { draft: OrderDraft }) {
  const t = useTranslations('pay');
  const tCheckout = useTranslations('checkout');
  const locale = useLocale();
  const [pending, startTransition] = useTransition();
  const [banner, setBanner] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<CardForm>({
    resolver: zodResolver(cardSchema),
    defaultValues: { name: '', number: '', expiry: '', cvc: '' },
  });

  const submit = handleSubmit((values) => {
    setBanner(null);
    startTransition(async () => {
      const result = await confirmDemoPayment(values);
      if (result.ok) {
        window.location.assign(result.redirect);
        return;
      }
      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          setError(field as keyof CardForm, { message });
        }
      }
      setBanner(result.message ?? 'errPayment');
      toast.error(t('failed'));
    });
  });

  return (
    <div className="mx-auto w-full max-w-[1170px] px-4 pb-16 pt-6 sm:px-6 xl:px-0">
      <p className="text-sm text-black/60">
        <Link href="/checkout" className="hover:text-black hover:underline">
          {tCheckout('breadcrumbCheckout')}
        </Link>
        <span aria-hidden="true"> / </span>
        <span className="text-black">{t('title')}</span>
      </p>

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,470px)_minmax(0,527px)] lg:justify-between">
        <section aria-labelledby="pay-title">
          <h1 id="pay-title" className="text-3xl font-medium tracking-[0.04em] text-black sm:text-4xl">
            {t('title')}
          </h1>
          <p className="mt-3 rounded border border-[#DB4444]/40 bg-[#DB4444]/5 px-4 py-3 text-sm text-black/80">
            {t('demoNotice')}
          </p>

          <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="card-name" className="text-base text-black/60">
                {t('nameOnCard')}
              </label>
              <input
                id="card-name"
                autoComplete="cc-name"
                aria-invalid={Boolean(errors.name)}
                {...register('name')}
                className={`${inputCls} ${errors.name ? 'ring-2 ring-[#DB4444]/60' : ''}`}
              />
              {errors.name && (
                <p className="text-sm text-[#DB4444]">{tCheckout(errors.name.message ?? 'errCardName')}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="card-number" className="text-base text-black/60">
                {t('cardNumber')}
              </label>
              <input
                id="card-number"
                inputMode="numeric"
                dir="ltr"
                autoComplete="cc-number"
                placeholder="4242 4242 4242 4242"
                aria-invalid={Boolean(errors.number)}
                {...register('number', {
                  onChange: (event) => {
                    const digits = String(event.target.value).replace(/\D/g, '').slice(0, 19);
                    setValue('number', digits.replace(/(.{4})/g, '$1 ').trim(), { shouldValidate: false });
                  },
                })}
                className={`${inputCls} ${errors.number ? 'ring-2 ring-[#DB4444]/60' : ''}`}
              />
              {errors.number && (
                <p className="text-sm text-[#DB4444]">{tCheckout(errors.number.message ?? 'errCardNumber')}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="card-expiry" className="text-base text-black/60">
                  {t('expiry')}
                </label>
                <input
                  id="card-expiry"
                  inputMode="numeric"
                  dir="ltr"
                  autoComplete="cc-exp"
                  placeholder="MM/YY"
                  aria-invalid={Boolean(errors.expiry)}
                  {...register('expiry', {
                    onChange: (event) => {
                      const digits = String(event.target.value).replace(/\D/g, '').slice(0, 4);
                      setValue('expiry', digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits, {
                        shouldValidate: false,
                      });
                    },
                  })}
                  className={`${inputCls} ${errors.expiry ? 'ring-2 ring-[#DB4444]/60' : ''}`}
                />
                {errors.expiry && (
                  <p className="text-sm text-[#DB4444]">{tCheckout(errors.expiry.message ?? 'errCardExpiry')}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="card-cvc" className="text-base text-black/60">
                  {t('cvc')}
                </label>
                <input
                  id="card-cvc"
                  inputMode="numeric"
                  dir="ltr"
                  autoComplete="cc-csc"
                  placeholder="123"
                  aria-invalid={Boolean(errors.cvc)}
                  {...register('cvc', {
                    onChange: (event) => {
                      setValue('cvc', String(event.target.value).replace(/\D/g, '').slice(0, 4), {
                        shouldValidate: false,
                      });
                    },
                  })}
                  className={`${inputCls} ${errors.cvc ? 'ring-2 ring-[#DB4444]/60' : ''}`}
                />
                {errors.cvc && (
                  <p className="text-sm text-[#DB4444]">{tCheckout(errors.cvc.message ?? 'errCardCvc')}</p>
                )}
              </div>
            </div>

            {banner && (
              <p role="alert" className="text-sm text-[#DB4444]">
                {tCheckout(banner)}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="flex h-14 items-center justify-center rounded bg-[#DB4444] px-10 text-base font-medium text-white transition hover:bg-[#A82F2F] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
            >
              {pending ? t('processing') : t('payNow', { total: money(draft.totals.total) })}
            </button>

            <p className="text-xs text-black/60">{t('securityNote')}</p>
          </form>
        </section>

        <section aria-labelledby="pay-summary" className="flex flex-col gap-6 lg:pt-4">
          <h2 id="pay-summary" className="text-xl font-medium text-black">
            {tCheckout('orderSummary')}
          </h2>

          <ul className="flex flex-col gap-4">
            {draft.lines.map((line, index) => (
              <li key={`${line.productId}-${index}`} className="flex items-start justify-between gap-4 text-base text-black">
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2">{locale === 'ar' && line.titleAr ? line.titleAr : line.title}</span>
                  {(line.colorName || line.sizeLabel) && (
                    <span className="block text-sm text-black/60">
                      {[locale === 'ar' ? line.colorNameAr ?? line.colorName : line.colorName, line.sizeLabel]
                        .filter(Boolean)
                        .join(' / ')}
                    </span>
                  )}
                  <span className="block text-sm text-black/60">× {line.qty}</span>
                </span>
                <span dir="ltr">{money(line.price * line.qty)}</span>
              </li>
            ))}
          </ul>

          <dl className="text-base text-black">
            <div className="flex justify-between border-b border-black/40 py-3">
              <dt>{tCheckout('subtotal')}</dt>
              <dd dir="ltr">{money(draft.totals.subtotal)}</dd>
            </div>
            {draft.totals.discount > 0 && (
              <div className="flex justify-between border-b border-black/40 py-3 text-[#0a8f3c]">
                <dt>{tCheckout('discount', { code: draft.coupon?.code ?? '' })}</dt>
                <dd dir="ltr">-{money(draft.totals.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between border-b border-black/40 py-3">
              <dt>{tCheckout('shipping')}</dt>
              <dd>{draft.totals.shipping === 0 ? tCheckout('free') : <span dir="ltr">{money(draft.totals.shipping)}</span>}</dd>
            </div>
            <div className="flex justify-between py-3 font-medium">
              <dt>{tCheckout('total')}</dt>
              <dd dir="ltr">{money(draft.totals.total)}</dd>
            </div>
          </dl>

          <p className="text-sm text-black/60">{t('sentTo', { email: draft.email })}</p>
        </section>
      </div>
    </div>
  );
}
