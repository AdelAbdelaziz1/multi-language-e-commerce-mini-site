import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercelHost ? `https://${vercelHost}` : 'http://localhost:3000')
).replace(/\/$/, '');

export const SITE_NAME = 'Exclusive';

export const absoluteUrl = (locale: string, path = '') => `${SITE_URL}/${locale}${path}`;

/** hreflang map for one locale-less path, including x-default. */
export function languageAlternates(path = '') {
  return {
    ...Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(l, path)])),
    'x-default': absoluteUrl(routing.defaultLocale, path),
  };
}

export function pageMetadata({
  locale,
  path = '',
  title,
  description,
  image = '/images/our-story.jpg',
  index = true,
}: {
  locale: string;
  path?: string;
  title: string;
  description: string;
  image?: string;
  index?: boolean;
}): Metadata {
  const url = absoluteUrl(locale, path);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title,
      description,
      url,
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      alternateLocale: locale === 'ar' ? 'en_US' : 'ar_EG',
      images: [{ url: image, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    robots: index ? undefined : { index: false, follow: true },
  };
}
