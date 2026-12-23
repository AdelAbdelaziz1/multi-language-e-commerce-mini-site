import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Cairo, Inter, Poppins } from 'next/font/google';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { StoreProvider } from '@/store/StoreProvider';
import { ToastWatcher } from '@/components/layout/ToastWatcher';
import { QuickViewProvider } from '@/context/QuickViewProvider';
import { QuickViewHost } from '@/components/product/QuickViewHost';
import { Toaster } from 'sonner';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import '../globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins-face',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-inter-face',
  display: 'swap',
});

const cairo = Cairo({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cairo-face',
  display: 'swap',
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t('home.title'), template: `%s | ${SITE_NAME}` },
    description: t('home.description'),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const t = await getTranslations('common');

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${poppins.variable} ${inter.variable} ${cairo.variable}`}
    >
      <body className="flex min-h-screen flex-col font-sans">
        <a
          href="#main"
          className="sr-only rounded bg-black px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[60]"
        >
          {t('skipToContent')}
        </a>
        <StoreProvider>
          <QuickViewProvider>
            <NextIntlClientProvider>
              <Header />
              <main id="main" className="flex-1">
                {children}
              </main>
              <Footer />
              <ScrollToTop />
              <ToastWatcher />
              <QuickViewHost />
              <Toaster position="bottom-center" dir={dir} richColors closeButton />
            </NextIntlClientProvider>
          </QuickViewProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
