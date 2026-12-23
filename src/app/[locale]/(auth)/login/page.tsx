import { staticMetadata } from '@/lib/seo';
import { setRequestLocale } from 'next-intl/server';
import { AuthShell } from '@/components/auth/AuthShell';
import { LoginForm } from '@/components/auth/LoginForm';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; registered?: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return staticMetadata(locale, 'login');
}

export default async function LoginPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { next, registered } = await searchParams;
  setRequestLocale(locale);

  return (
    <AuthShell>
      <LoginForm locale={locale} next={next} justRegistered={registered === '1'} />
    </AuthShell>
  );
}
