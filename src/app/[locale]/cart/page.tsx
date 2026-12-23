import { staticMetadata } from '@/lib/seo';
import { setRequestLocale } from 'next-intl/server';
import { CartPage } from '@/components/cart/CartPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return staticMetadata(locale, 'cart');
}

export default async function CartRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <CartPage />;
}
