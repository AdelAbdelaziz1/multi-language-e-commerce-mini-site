import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ProductListing } from '@/components/product/ProductListing';
import { getProducts } from '@/services/products';
import { staticMetadata } from '@/lib/seo';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ sort?: string; q?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return staticMetadata(locale, 'products');
}

export default async function ProductsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { sort, q = '' } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations('category');

  const query = q.trim().toLowerCase();
  const products = (await getProducts()).filter(
    (p) => !query || p.name.toLowerCase().includes(query) || p.nameAr?.includes(query),
  );

  return (
    <ProductListing
      query={q.trim()}
      locale={locale}
      path="/products"
      title={t('allProducts')}
      products={products}
      sort={sort}
    />
  );
}
