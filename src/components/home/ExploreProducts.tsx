import { getTranslations } from 'next-intl/server';
import { getExploreProducts } from '@/services/products';
import { ExploreProductsGrid } from './ExploreProductsGrid';

export async function ExploreProducts({ viewAllHref = '/products' }: { viewAllHref?: string }) {
  const t = await getTranslations('explore');

  const products = await getExploreProducts(24).catch((error: unknown) => {
    console.error('[home] product fetch failed:', error);
    return null;
  });

  if (!products) {
  return (
    <p role="alert" className="mx-auto w-full max-w-[1170px] px-4 py-10 text-center text-black/60 sm:px-6 xl:px-0">
      {t('error')}
    </p>
  );
  }

  return <ExploreProductsGrid products={products} viewAllHref={viewAllHref} />;
}
