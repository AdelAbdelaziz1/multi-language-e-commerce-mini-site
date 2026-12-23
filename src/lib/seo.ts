import { getTranslations } from 'next-intl/server';
import { pageMetadata } from './site';

export type SeoPage =
  | 'home' | 'products' | 'about' | 'contact' | 'cart'
  | 'wishlist' | 'checkout' | 'account' | 'login' | 'signup';

const PRIVATE = new Set<SeoPage>(['cart', 'wishlist', 'checkout', 'account', 'login', 'signup']);

export async function staticMetadata(locale: string, page: SeoPage) {
  const t = await getTranslations({ locale, namespace: 'seo' });
  const metadata = pageMetadata({
    locale,
    path: page === 'home' ? '' : `/${page}`,
    title: t(`${page}.title`),
    description: t(`${page}.description`),
    index: !PRIVATE.has(page),
  });
  // The home title already carries the brand, so it skips the layout template.
  return page === 'home' ? { ...metadata, title: { absolute: t('home.title') } } : metadata;
}
