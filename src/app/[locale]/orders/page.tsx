import { setRequestLocale } from 'next-intl/server';
import { OrdersPage } from '@/components/orders/OrdersPage';
import { infoMetadata } from '@/components/info/InfoPage';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return infoMetadata((await params).locale, 'orders');
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <OrdersPage />;
}
