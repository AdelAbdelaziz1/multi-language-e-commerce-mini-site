import { getTranslations } from 'next-intl/server';
import { getProductsByCategory } from '@/services/products';
import { ProductListing } from './ProductListing';

/** Product listing, streamed inside Suspense. */
export async function CategoryContent({
  locale,
  canonical,
  sort,
}: {
  locale: string;
  canonical: string;
  sort?: string;
}) {
  const tCategories = await getTranslations('categories');
  const products = await getProductsByCategory(canonical);

  return (
    <ProductListing
      locale={locale}
      path={`/category/${canonical}`}
      title={tCategories(canonical)}
      products={products}
      sort={sort}
    />
  );
}
