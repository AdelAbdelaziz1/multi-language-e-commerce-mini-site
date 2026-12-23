import { getTranslations } from 'next-intl/server';
import { JsonLd, breadcrumbList } from '@/components/seo/JsonLd';
import { itemListSchema } from '@/lib/structured-data';
import { Link } from '@/i18n/navigation';
import type { Product } from '@/lib/products';
import { absoluteUrl } from '@/lib/site';
import { ProductCard } from './ProductCard';

const SORTS = [
  { value: '', key: 'sortDefault' },
  { value: 'price-asc', key: 'sortPriceAsc' },
  { value: 'price-desc', key: 'sortPriceDesc' },
] as const;

export async function ProductListing({
  locale,
  path,
  title,
  products,
  sort = '',
  query = '',
}: {
  locale: string;
  path: string;
  title: string;
  products: Product[];
  sort?: string;
  query?: string;
}) {
  const t = await getTranslations('category');
  const tProduct = await getTranslations('product');

  const sorted = [...products];
  if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);

  return (
    <div className="mx-auto w-full max-w-[1170px] px-4 py-8 sm:px-6 sm:py-12 xl:px-0">
      <JsonLd
        data={breadcrumbList([
          { name: tProduct('home'), url: absoluteUrl(locale) },
          { name: title, url: absoluteUrl(locale, path) },
        ])}
      />
      {products.length > 0 && <JsonLd data={itemListSchema(products, locale, path)} />}
      <nav aria-label={tProduct('breadcrumb')} className="mb-8 text-sm">
        <ol className="flex items-center gap-3">
          <li>
            <Link href="/" className="text-black/60 hover:text-[#DB4444]">
              {tProduct('home')}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium">{title}</li>
        </ol>
      </nav>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold sm:text-4xl">{title}</h1>
        <nav aria-label={t('sortBy')} className="flex flex-wrap items-center gap-2 text-sm">
          <span>{t('sortBy')}:</span>
          {SORTS.map((option) => (
            <Link
              key={option.key}
              href={{ pathname: path, query: { ...(query && { q: query }), ...(option.value && { sort: option.value }) } }}
              scroll={false}
              aria-current={sort === option.value ? 'true' : undefined}
              className={`rounded border px-3 py-2 ${
                sort === option.value ? 'border-black bg-black text-white' : 'border-black/30'
              }`}
            >
              {t(option.key)}
            </Link>
          ))}
        </nav>
      </div>

      <h2 className="sr-only">{t('results')}</h2>

      {sorted.length === 0 ? (
        <p className="rounded bg-[#F5F5F5] px-6 py-16 text-center">{t('empty')}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-[30px]">
          {sorted.map((product) => (
            <li key={product.id} className="min-w-0">
              <ProductCard product={product} className="w-full" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
