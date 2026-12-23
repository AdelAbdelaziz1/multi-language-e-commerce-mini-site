import { staticMetadata } from '@/lib/seo';
import { setRequestLocale } from 'next-intl/server';
import { getJustForYouProducts, getProducts } from '@/services/products';
import { WishlistSection } from '@/components/wishlist/WishlistSection';
import { JustForYou } from '@/components/wishlist/JustForYou';
import type { Product } from '@/lib/products';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return staticMetadata(locale, 'wishlist');
}

export default async function WishlistPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // The wishlist itself lives in the browser, so a failed fetch must not break the page.
  const [catalog, recommended] = await Promise.all([
    getProducts(40).catch((error) => {
      console.error('[wishlist] catalog failed:', error);
      return [] as Product[];
    }),
    getJustForYouProducts(4).catch((error) => {
      console.error('[wishlist] recommendations failed:', error);
      return [] as Product[];
    }),
  ]);

  return (
    <>
      <WishlistSection catalog={catalog} />
      <JustForYou products={recommended} />
    </>
  );
}
