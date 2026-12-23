import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Product } from '@/lib/products';
import { WishlistCard } from './WishlistCard';

export async function JustForYou({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
  const t = await getTranslations('justForYou');

  return (
    <section aria-labelledby="just-for-you-title" className="mx-auto w-full max-w-[1170px] px-4 py-16 sm:px-6 lg:py-20 xl:px-0">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="h-10 w-5 rounded bg-[#DB4444]" />
          <h2 id="just-for-you-title" className="text-lg sm:text-xl">
            {t('title')}
          </h2>
        </div>
        <Link
          href="/products"
          className="rounded border border-black/50 px-6 py-3 text-sm font-medium text-black transition sm:px-12 sm:py-4 sm:text-base hover:border-[#DB4444] hover:bg-[#DB4444] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
        >
          {t('seeAll')}
        </Link>
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:mt-[60px] md:grid-cols-3 lg:grid-cols-4 lg:gap-x-[30px]">
        {products.map((product) => (
          <li key={product.id} className="min-w-0">
            <WishlistCard product={product} variant="recommend" />
          </li>
        ))}
      </ul>
    </section>
  );
}
