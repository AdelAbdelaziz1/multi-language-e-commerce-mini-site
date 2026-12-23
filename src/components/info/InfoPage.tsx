import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/site';

export type InfoKey =
  | 'forgot-password' | 'privacy-policy' | 'terms' | 'faq'
  | 'orders' | 'cancellations' | 'reviews';

export async function infoMetadata(locale: string, page: InfoKey) {
  const t = await getTranslations({ locale, namespace: 'info' });
  // Placeholder content stays out of search results until the real text is written.
  return pageMetadata({
    locale,
    path: `/${page}`,
    title: t(`${page}.title`),
    description: t(`${page}.body`),
    index: false,
  });
}

export async function InfoPage({ locale, page }: { locale: string; page: InfoKey }) {
  setRequestLocale(locale);
  const t = await getTranslations('info');

  return (
    <div className="mx-auto flex w-full max-w-[700px] flex-col items-center gap-6 px-4 py-20 text-center">
      <h1 className="text-3xl font-semibold">{t(`${page}.title`)}</h1>
      <p className="leading-7 text-black/70">{t(`${page}.body`)}</p>
      <Link href="/" className="rounded bg-[#DB4444] px-10 py-3 font-medium text-white">
        {t('home')}
      </Link>
    </div>
  );
}
