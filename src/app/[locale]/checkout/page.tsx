import { staticMetadata } from '@/lib/seo';
import { setRequestLocale } from 'next-intl/server';
import { CheckoutPage } from '@/components/checkout/CheckoutPage';
import { paymentMode } from '@/lib/payments/config';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return staticMetadata(locale, 'checkout');
}

export default async function CheckoutRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <CheckoutPage paymentMode={paymentMode()} />;
}
