import { getTranslations } from 'next-intl/server';
import { getFlashSaleProducts } from '@/services/products';
import { FlashSalesCarousel } from './FlashSalesCarousel';

/**
 * The server picks the end date and passes it down, so the server and the client
 * count down to the same instant. It is derived rather than hard-coded so a demo
 * build always has a live sale; the countdown shows an "ended" line once it passes.
 */
const SALE_ENDS_AT = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();

export async function FlashSales() {
  const t = await getTranslations('flashSales');

  const products = await getFlashSaleProducts(8).catch((error: unknown) => {
    console.error('[home] product fetch failed:', error);
    return null;
  });

  if (!products) {
  return (
    <p role="alert" className="py-10 text-center text-black/60">
      {t('loadError')}
    </p>
  );
  }

  return <FlashSalesCarousel products={products} endDate={SALE_ENDS_AT} />;
}
