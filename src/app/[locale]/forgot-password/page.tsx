import { InfoPage, infoMetadata } from '@/components/info/InfoPage';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return infoMetadata((await params).locale, 'forgot-password');
}

export default async function Page({ params }: Props) {
  return <InfoPage locale={(await params).locale} page="forgot-password" />;
}
