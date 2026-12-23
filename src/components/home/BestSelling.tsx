import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getBestSellingProducts } from '@/services/products';
import { ProductCard } from '@/components/product/ProductCard';

export async function BestSelling() {
  const t = await getTranslations('bestSelling');

  const products = await getBestSellingProducts(4).catch((error: unknown) => {
    console.error('[home] product fetch failed:', error);
    return null;
  });

  if (!products) {
  return (
    <p role="alert" className="mx-auto max-w-[1170px] px-4 py-10 text-center text-black/60 sm:px-6 xl:px-0">
      {t('loadError')}
    </p>
  );
  }

  return (
    <section
      aria-labelledby="best-selling-title"
      className="mx-auto w-full max-w-[1170px] px-4 py-10 sm:px-6 xl:px-0"
    >
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="h-10 w-5 rounded bg-[#DB4444]" />
        <p className="text-base font-semibold text-[#DB4444]">{t('eyebrow')}</p>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <h2 id="best-selling-title" className="text-xl font-semibold tracking-[0.02em] sm:text-4xl">
          {t('title')}
        </h2>

        <Link
          href="/products"
          className="shrink-0 rounded bg-[#DB4444] px-4 py-2.5 text-xs font-medium text-[#FAFAFA] transition hover:bg-[#A82F2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] sm:px-12 sm:py-4 sm:text-base"
        >
          {t('viewAll')}
        </Link>
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-[30px]">
        {products.map((product) => (
          <li key={product.id} className="min-w-0">
            <ProductCard product={product} className="w-full" />
          </li>
        ))}
      </ul>
    </section>
  );
}
