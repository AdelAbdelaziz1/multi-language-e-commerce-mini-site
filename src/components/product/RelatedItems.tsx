import { getTranslations } from 'next-intl/server';
import type { Product } from '@/lib/products';
import { ProductCard } from './ProductCard';

export async function RelatedItems({ products }: { products: Product[] }) {
  const t = await getTranslations('product');
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="related-heading" className="mt-16 lg:mt-20">
      <h2 id="related-heading" className="mb-8 text-xl font-semibold text-black">
        {t('relatedHeading')}
      </h2>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-[30px]">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
