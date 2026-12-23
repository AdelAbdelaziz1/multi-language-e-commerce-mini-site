import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { staticMetadata } from '@/lib/seo';
import { readReceipt } from '@/lib/payments/receipt';
import { readStripeSession } from '@/lib/payments/stripe';
import { stripeEnabled } from '@/lib/payments/config';
import { OrderConfirmation, type ConfirmationView } from '@/components/checkout/OrderConfirmation';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ session_id?: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const base = await staticMetadata(locale, 'checkout');
  return { ...base, robots: { index: false, follow: false } };
}

function variantLabel(
  line: { colorName?: string; colorNameAr?: string; sizeLabel?: string },
  locale: string,
) {
  const color = locale === 'ar' ? line.colorNameAr ?? line.colorName : line.colorName;
  const parts = [color, line.sizeLabel].filter(Boolean);
  return parts.length ? parts.join(' / ') : undefined;
}

export default async function CheckoutSuccessRoute({ params, searchParams }: Props) {
  const { locale } = await params;
  const { session_id: sessionId } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations('checkout');

  // Stripe sends the shopper back with the session id: Stripe itself is the
  // source of truth for whether that session was paid.
  if (sessionId && stripeEnabled) {
    let session: Awaited<ReturnType<typeof readStripeSession>> | null = null;
    try {
      session = await readStripeSession(sessionId);
    } catch (error) {
      console.error('[checkout] could not verify the Stripe session:', error);
    }

    if (session && !session.paid) {
      return (
        <div className="mx-auto flex w-full max-w-[700px] flex-col items-center gap-5 px-4 py-24 text-center">
          <h1 className="text-3xl font-semibold">{t('paymentPendingTitle')}</h1>
          <p className="text-black/70">{t('paymentPendingBody')}</p>
          <Link href="/checkout" className="rounded bg-[#DB4444] px-8 py-3 font-medium text-white">
            {t('backToCheckout')}
          </Link>
        </div>
      );
    }

    if (session) {
      const view: ConfirmationView = {
        reference: session.reference || sessionId,
        createdAt: new Date().toISOString(),
        paid: true,
        method: 'card',
        provider: 'stripe',
        email: session.email ?? '',
        customerName: '',
        total: session.total,
        currency: session.currency,
        lines: session.items.map((item) => ({
          title: item.name,
          qty: item.qty,
          price: item.qty > 0 ? item.amount / item.qty : item.amount,
        })),
      };
      return <OrderConfirmation view={view} />;
    }
  }

  const receipt = await readReceipt();
  if (!receipt) {
    return (
      <div className="mx-auto flex w-full max-w-[700px] flex-col items-center gap-5 px-4 py-24 text-center">
        <h1 className="text-3xl font-semibold">{t('noOrderTitle')}</h1>
        <p className="text-black/70">{t('noOrderBody')}</p>
        <Link href="/cart" className="rounded bg-[#DB4444] px-8 py-3 font-medium text-white">
          {t('breadcrumbViewCart')}
        </Link>
      </div>
    );
  }

  const view: ConfirmationView = {
    reference: receipt.reference,
    createdAt: receipt.createdAt,
    paid: receipt.paid,
    method: receipt.method,
    provider: receipt.provider,
    email: receipt.email,
    customerName: receipt.customerName,
    total: receipt.totals.total,
    currency: 'USD',
    card: receipt.card,
    lines: receipt.lines.map((line) => ({
      title: locale === 'ar' && line.titleAr ? line.titleAr : line.title,
      qty: line.qty,
      price: line.price,
      variant: variantLabel(line, locale),
    })),
  };

  return <OrderConfirmation view={view} />;
}
