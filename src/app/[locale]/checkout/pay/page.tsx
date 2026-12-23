import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { staticMetadata } from '@/lib/seo';
import { readDraft } from '@/lib/payments/receipt';
import { DemoPaymentPage } from '@/components/checkout/DemoPaymentPage';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const base = await staticMetadata(locale, 'checkout');
  return { ...base, robots: { index: false, follow: false } };
}

export default async function DemoPaymentRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  // The draft is signed and http-only, so it cannot be edited in the browser.
  const draft = await readDraft();
  if (!draft) redirect(`/${locale}/checkout`);

  return <DemoPaymentPage draft={draft} />;
}
