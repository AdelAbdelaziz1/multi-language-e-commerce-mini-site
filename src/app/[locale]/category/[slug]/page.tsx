import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CategoryContent } from '@/components/product/CategoryContent';
import { ProductListingSkeleton } from '@/components/product/ProductListingSkeleton';
import { getApiCategory, SIDEBAR_LINKS, SIDEBAR_TO_API } from '@/lib/categories';
import { pageMetadata } from '@/lib/site';

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ sort?: string }>;
};

/** Sidebar aliases share the canonical URL of the real category. */
function resolve(slug: string) {
  const canonical = SIDEBAR_TO_API[slug] ?? slug;
  const known = Boolean(getApiCategory(canonical)) || SIDEBAR_LINKS.some((l) => l.slug === slug);
  return known ? canonical : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const canonical = resolve(slug);
  if (!canonical) return {};
  const t = await getTranslations({ locale, namespace: 'category' });
  const tCategories = await getTranslations({ locale, namespace: 'categories' });
  const name = tCategories(canonical);
  return pageMetadata({
    locale,
    path: `/category/${canonical}`,
    title: name,
    description: t('description', { name }),
    // Departments with no products yet should not be indexed.
    index: Boolean(getApiCategory(canonical)),
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { locale, slug } = await params;
  const { sort } = await searchParams;
  setRequestLocale(locale);

  // Resolved before streaming, so an unknown slug still returns a real 404.
  const canonical = resolve(slug);
  if (!canonical) notFound();

  return (
    <Suspense fallback={<ProductListingSkeleton />}>
      <CategoryContent locale={locale} canonical={canonical} sort={sort} />
    </Suspense>
  );
}
