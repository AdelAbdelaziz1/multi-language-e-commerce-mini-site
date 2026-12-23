import { staticMetadata } from '@/lib/seo';
import { setRequestLocale } from 'next-intl/server';
import { AccountPage } from '@/components/account/AccountPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return staticMetadata(locale, 'account');
}

export default async function AccountRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <AccountPage />;
}
