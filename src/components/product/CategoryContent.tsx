import { getTranslations } from 'next-intl/server';
import { getProductsByCategory } from '@/services/products';
import { ProductListing } from './ProductListing';

/** Streamed inside Suspense so the page shell (and its 404 decision) renders first. */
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
