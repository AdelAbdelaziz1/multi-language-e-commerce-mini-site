'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Product } from '@/lib/products';
import { ProductCard } from '@/components/product/ProductCard';
import { Countdown } from './Countdown';

const STEP = 300;
const DRAG_THRESHOLD = 6;

export function FlashSalesCarousel({
  products,
  endDate,
}: {
  products: Product[];
  endDate: string;
}) {
  const t = useTranslations('flashSales');
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, captured: false, startX: 0, startLeft: 0, moved: 0 });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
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

  const scrollBy = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 30 : STEP;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;
    drag.current = { active: true, captured: false, startX: event.clientX, startLeft: el.scrollLeft, moved: 0 };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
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

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!drag.current.active) return;
    if (drag.current.captured && el?.hasPointerCapture(event.pointerId)) {
      el.releasePointerCapture(event.pointerId);
    }
    drag.current.active = false;
    drag.current.captured = false;
    setDragging(false);
  };

  const onClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (drag.current.moved > DRAG_THRESHOLD) {
      event.preventDefault();
      event.stopPropagation();
    }
    drag.current.moved = 0;
  };

  const arrow =
    'grid size-[46px] place-items-center rounded-full bg-[#F5F5F5] transition hover:bg-[#DB4444] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#F5F5F5] disabled:hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]';

  return (
    <section
      aria-labelledby="flash-sales-title"
      aria-roledescription="carousel"
      className="mx-auto w-full max-w-[1170px] px-4 py-10 sm:px-6 xl:px-0"
    >
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="h-10 w-5 rounded bg-[#DB4444]" />
        <p className="text-base font-semibold text-[#DB4444]">{t('eyebrow')}</p>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div className="flex flex-wrap items-end gap-x-10 gap-y-4">
          <h2 id="flash-sales-title" className="text-3xl font-semibold tracking-[0.02em] sm:text-4xl">
            {t('title')}
          </h2>
          <Countdown endDate={endDate} />
        </div>

        <div className="flex gap-2">
          <button type="button" aria-label={t('previous')} disabled={!canPrev} onClick={() => scrollBy(-1)} className={arrow}>
            <svg viewBox="0 0 24 24" className="size-6 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 12H4M10 6l-6 6 6 6" />
            </svg>
          </button>
          <button type="button" aria-label={t('next')} disabled={!canNext} onClick={() => scrollBy(1)} className={arrow}>
            <svg viewBox="0 0 24 24" className="size-6 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 12h16M14 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={update}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(event) => event.preventDefault()}
        tabIndex={0}
        aria-label={t('title')}
        className={`-me-4 mt-10 flex select-none gap-[30px] overflow-x-auto overscroll-x-contain scroll-smooth pe-4 pb-4 [--n:1.15] sm:[--n:2.15] lg:[--n:3.15] xl:[--n:4] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:me-0 sm:pe-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DB4444] ${
          dragging ? 'cursor-grabbing snap-none' : 'cursor-grab snap-x snap-mandatory'
        }`}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') scrollBy(1);
          if (event.key === 'ArrowLeft') scrollBy(-1);
        }}
      >
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            className="w-[calc((100%_-_(var(--n)_-_1)*30px)/var(--n))] shrink-0 snap-start"
          />
        ))}
      </div>

      <div className="mt-10 flex justify-center">
        <Link
          href="/category/electronics"
          className="rounded bg-[#DB4444] px-12 py-4 text-base font-medium text-[#FAFAFA] transition hover:bg-[#A82F2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
        >
          {t('viewAll')}
        </Link>
      </div>
    </section>
  );
}
