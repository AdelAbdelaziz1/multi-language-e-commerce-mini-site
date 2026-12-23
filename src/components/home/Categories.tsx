'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

const svg = (children: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className="size-12 sm:size-14"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

const CATEGORIES = [
  {
    slug: 'electronics',
    icon: svg(
      <>
        <rect x="3" y="4" width="18" height="12" rx="1.5" />
        <path d="M3 13h18M9 20h6M12 16v4" />
      </>,
    ),
  },
  {
    slug: 'jewelery',
    icon: svg(
      <>
        <rect x="6.5" y="6" width="11" height="12" rx="3.5" />
        <path d="M9 6V2.5h6V6M9 18v3.5h6V18M10.5 14v-2M12 14v-4M13.5 14v-3" />
      </>,
    ),
  },
  {
    slug: 'womens-clothing',
    icon: svg(<path d="M9 3h6l-1 5 5 12H5l5-12z" />),
  },
  {
    slug: 'mens-clothing',
    icon: svg(<path d="M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z" />),
  },
] as const;

const DRAG_THRESHOLD = 6;

export function Categories() {
  const t = useTranslations('browse');
  const tCategories = useTranslations('categories');
  const trackRef = useRef<HTMLUListElement>(null);
  const drag = useRef({ active: false, captured: false, startX: 0, startLeft: 0, moved: 0 });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [dragging, setDragging] = useState(false);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [update]);

  const scroll = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const item = el.firstElementChild as HTMLElement | null;
    const step = item ? item.offsetWidth + 16 : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const onPointerDown = (event: React.PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;
    drag.current = { active: true, captured: false, startX: event.clientX, startLeft: el.scrollLeft, moved: 0 };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLUListElement>) => {
    const el = trackRef.current;
    if (!drag.current.active || !el) return;
    const dx = event.clientX - drag.current.startX;
    // Capturing on pointerdown retargets the click to the track, so the cards'
    // links and buttons never fire. Wait until the pointer has really moved,
    // then capture for the rest of the drag.
    if (!drag.current.captured) {
      if (Math.abs(dx) <= DRAG_THRESHOLD) return;
      drag.current.captured = true;
      el.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    drag.current.moved = Math.max(drag.current.moved, Math.abs(dx));
    el.scrollLeft = drag.current.startLeft - dx;
  };

  const endDrag = (event: React.PointerEvent<HTMLUListElement>) => {
    const el = trackRef.current;
    if (!drag.current.active) return;
    if (drag.current.captured && el?.hasPointerCapture(event.pointerId)) {
      el.releasePointerCapture(event.pointerId);
    }
    drag.current.active = false;
    drag.current.captured = false;
    setDragging(false);
  };

  const onClickCapture = (event: React.MouseEvent<HTMLUListElement>) => {
    if (drag.current.moved > DRAG_THRESHOLD) {
      event.preventDefault();
      event.stopPropagation();
    }
    drag.current.moved = 0;
  };

  const hasOverflow = canPrev || canNext;

  const arrow =
    'grid size-10 place-items-center rounded-full bg-[#F5F5F5] transition sm:size-[46px] hover:bg-[#DB4444] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#F5F5F5] disabled:hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]';

  return (
    <section
      aria-labelledby="categories-title"
      aria-roledescription="carousel"
      className="mx-auto w-full max-w-[1170px] px-4 py-10 sm:px-6 xl:px-0"
    >
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="h-10 w-5 rounded bg-[#DB4444]" />
        <p className="text-base font-semibold text-[#DB4444]">{t('eyebrow')}</p>
      </div>

      <div className="mt-6 flex items-end justify-between gap-4">
        <h2 id="categories-title" className="text-2xl font-semibold tracking-[0.02em] sm:text-4xl">
          {t('title')}
        </h2>

        {hasOverflow && (
          <div className="flex shrink-0 gap-2">
            <button type="button" aria-label={t('previous')} disabled={!canPrev} onClick={() => scroll(-1)} className={arrow}>
              <svg viewBox="0 0 24 24" className="size-5 rtl:rotate-180 sm:size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 12H4M10 6l-6 6 6 6" />
              </svg>
            </button>
            <button type="button" aria-label={t('next')} disabled={!canNext} onClick={() => scroll(1)} className={arrow}>
              <svg viewBox="0 0 24 24" className="size-5 rtl:rotate-180 sm:size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12h16M14 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        )}
      </div>

      <ul
        ref={trackRef}
        onScroll={update}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(event) => event.preventDefault()}
        aria-label={t('title')}
        className={`-me-4 mt-10 flex select-none gap-4 overflow-x-auto overscroll-x-contain scroll-smooth pe-4 pb-4 sm:me-0 sm:gap-[30px] sm:pe-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          dragging ? 'cursor-grabbing snap-none' : 'cursor-grab snap-x snap-mandatory'
        }`}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') scroll(1);
          if (event.key === 'ArrowLeft') scroll(-1);
        }}
      >
        {CATEGORIES.map((category) => (
          <li key={category.slug} className="w-[140px] shrink-0 snap-start sm:w-[170px] xl:flex-1">
            <Link
              href={`/category/${category.slug}`}
              className="flex h-[125px] flex-col items-center justify-center gap-4 rounded border border-black/30 text-black transition-colors duration-200 hover:border-[#DB4444] hover:bg-[#DB4444] hover:text-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] active:scale-[0.98] sm:h-[145px]"
            >
              {category.icon}
              <span className="text-sm sm:text-base">{tCategories(category.slug)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
