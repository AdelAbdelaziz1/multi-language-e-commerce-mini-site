'use client';

import { useCallback, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Product } from '@/lib/products';
import { ProductCard } from '@/components/product/ProductCard';

/** 12 divides evenly into 2, 3 and 4 columns, so no page leaves a ragged last row. */
const PAGE_SIZE = 12;

const arrow =
  'grid size-10 place-items-center rounded-full bg-[#F5F5F5] transition sm:size-[46px] ' +
  'hover:bg-[#DB4444] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 ' +
  'disabled:hover:bg-[#F5F5F5] disabled:hover:text-black ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] ' +
  'motion-reduce:transition-none';

export function ExploreProductsGrid({
  products,
  viewAllHref,
}: {
  products: Product[];
  viewAllHref: string;
}) {
  const t = useTranslations('explore');
  const sectionRef = useRef<HTMLElement>(null);
  const pages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const [page, setPage] = useState(0);

  const goTo = useCallback(
    (next: number) => {
      setPage(next);

      // The arrows sit above the grid; after scrolling down the page the new
      // products would swap off-screen, so bring the section back into view.
      const section = sectionRef.current;
      if (section && section.getBoundingClientRect().top < 0) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        section.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
    },
    [],
  );

  const visible = products.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="explore-title"
      className="mx-auto w-full max-w-[1170px] scroll-mt-24 px-4 py-12 sm:px-6 xl:px-0"
    >
      <div className="flex items-center gap-4">
        <span aria-hidden className="h-10 w-5 rounded bg-[#DB4444]" />
        <p className="text-base font-semibold text-[#DB4444]">{t('eyebrow')}</p>
      </div>

      <div className="mt-6 flex items-end justify-between gap-4">
        <h2 id="explore-title" className="text-2xl font-semibold tracking-[0.04em] sm:text-4xl">
          {t('title')}
        </h2>

        {pages > 1 && (
          <div className="flex shrink-0 items-center gap-3">
            <p dir="ltr" className="text-sm tabular-nums text-black/60" aria-hidden>
              {page + 1} / {pages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label={t('prev')}
                disabled={page === 0}
                onClick={() => goTo(Math.max(0, page - 1))}
                className={arrow}
              >
                <svg viewBox="0 0 24 24" className="size-5 rtl:-scale-x-100 sm:size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 12H4M10 6l-6 6 6 6" />
                </svg>
              </button>
              <button
                type="button"
                aria-label={t('next')}
                disabled={page === pages - 1}
                onClick={() => goTo(Math.min(pages - 1, page + 1))}
                className={arrow}
              >
                <svg viewBox="0 0 24 24" className="size-5 rtl:-scale-x-100 sm:size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 12h16M14 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {t('page', { page: page + 1, pages })}
      </p>

      {visible.length === 0 ? (
        <p className="mt-10 rounded bg-[#F5F5F5] px-6 py-16 text-center text-black/60">{t('empty')}</p>
      ) : (
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-[30px] lg:gap-y-[60px]">
          {visible.map((product) => (
            <li key={product.id} className="min-w-0">
              <ProductCard product={product} className="w-full" inlineMeta />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-12 flex justify-center">
        <Link
          href={viewAllHref}
          className="rounded bg-[#DB4444] px-12 py-4 text-base font-medium text-[#FAFAFA] transition hover:bg-[#A82F2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] motion-reduce:transition-none"
        >
          {t('viewAll')}
        </Link>
      </div>
    </section>
  );
}
