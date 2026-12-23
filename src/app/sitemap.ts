import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getProducts } from '@/services/products';
import { CATEGORIES } from '@/lib/categories';
import { absoluteUrl, languageAlternates } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts().catch(() => []);
  const paths = [
    '',
    '/products',
    '/about',
    '/contact',
    ...CATEGORIES.map((c) => `/category/${c.slug}`),
    ...products.map((p) => `/product/${p.id}`),
  ];

  return paths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(locale, path),
      alternates: { languages: languageAlternates(path) },
    })),
  );
}
