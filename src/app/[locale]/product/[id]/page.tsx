import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getProductDetail } from '@/services/products';
import { API_TO_LABEL_KEY } from '@/lib/categories';
import { JsonLd, breadcrumbList } from '@/components/seo/JsonLd';
import { localDescription, localName } from '@/lib/localize';
import { absoluteUrl, pageMetadata } from '@/lib/site';
import { ProductDetailView } from '@/components/product/ProductDetailView';
import { ProductMeta } from '@/components/product/ProductMeta';
import { RelatedItemsSection } from '@/components/product/RelatedItemsSection';

type Params = { locale: string; id: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const product = await getProductDetail(id);
  if (!product) return {};
  const t = await getTranslations({ locale, namespace: 'seo' });
  const name = localName(product, locale);
  return pageMetadata({
    locale,
    path: `/product/${id}`,
    title: name,
    description: t('productDescription', { name, price: product.price.toFixed(2) }),
    image: product.image,
  });
}

export default async function ProductRoute({ params }: { params: Promise<Params> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const product = await getProductDetail(id);
  if (!product) notFound();

  const t = await getTranslations('product');
  const tCategories = await getTranslations('categories');

  const labelKey = API_TO_LABEL_KEY[product.category];
  const categoryLabel = labelKey && tCategories.has(labelKey) ? tCategories(labelKey) : product.category;
  const name = localName(product, locale);
  const categoryPath = labelKey ? `/category/${labelKey}` : '/products';
  const url = absoluteUrl(locale, `/product/${id}`);

  // No aggregateRating: the fallback source estimates review counts.
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description: localDescription(product, locale),
    image: [product.image],
    sku: product.id,
    category: categoryLabel,
    offers: {
      '@type': 'Offer',
      url,
      price: product.price.toFixed(2),
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };

  return (
    <div className="mx-auto w-full max-w-[1170px] px-4 py-8 sm:px-6 sm:py-12 xl:px-0">
      <JsonLd data={productSchema} />
      <JsonLd
        data={breadcrumbList([
          { name: t('home'), url: absoluteUrl(locale) },
          { name: categoryLabel, url: absoluteUrl(locale, categoryPath) },
          { name, url },
        ])}
      />
      <nav aria-label={t('breadcrumb')} className="mb-8 text-sm">
        <ol className="flex flex-wrap items-center gap-3">
          <li>
            <Link href="/" className="text-black/60 transition-colors hover:text-[#DB4444]">
              {t('home')}
            </Link>
          </li>
          <li aria-hidden="true" className="text-black/60">
            /
          </li>
          <li>
            <Link href={categoryPath} className="text-black/60 transition-colors hover:text-[#DB4444]">
              {categoryLabel}
            </Link>
          </li>
          <li aria-hidden="true" className="text-black/60">
            /
          </li>
          <li aria-current="page" className="font-medium text-black">
            {name}
          </li>
        </ol>
      </nav>

      <ProductDetailView key={product.id} product={product}>
        <ProductMeta />
      </ProductDetailView>

      <RelatedItemsSection product={product} />
    </div>
  );
}
