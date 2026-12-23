'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

const AUTOPLAY_MS = 5000;
const SWIPE_THRESHOLD = 50;

type Slide = { id: string; eyebrow: string; title: string; href: string };

const SLIDES: Slide[] = [
  { id: 'iphone', eyebrow: 'hero.slide1Eyebrow', title: 'hero.slide1Title', href: '/category/electronics' },
  { id: 'jewellery', eyebrow: 'hero.slide2Eyebrow', title: 'hero.slide2Title', href: '/category/jewelery' },
  { id: 'women', eyebrow: 'hero.slide3Eyebrow', title: 'hero.slide3Title', href: '/category/womens-clothing' },
  { id: 'men', eyebrow: 'hero.slide4Eyebrow', title: 'hero.slide4Title', href: '/category/mens-clothing' },
  { id: 'deal', eyebrow: 'hero.slide5Eyebrow', title: 'hero.slide5Title', href: '/category/electronics' },
];

const MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function watchMotion(onChange: () => void) {
  const mq = window.matchMedia(MOTION_QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

export function HeroCarousel() {
  const t = useTranslations();
  const isRtl = useLocale() === 'ar';
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(
    watchMotion,
    () => window.matchMedia(MOTION_QUERY).matches,
    () => false,
  );
  const touchStartX = useRef<number | null>(null);

  const count = SLIDES.length;
  const goTo = useCallback((i: number) => setIndex((i + count) % count), [count]);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, reducedMotion, count]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    // Arrow keys follow the reading direction: in RTL, Right goes back.
    if (event.key === 'ArrowRight') goTo(index + (isRtl ? -1 : 1));
    if (event.key === 'ArrowLeft') goTo(index + (isRtl ? 1 : -1));
  };

  const onTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0].clientX;
    setPaused(true);
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const dx = event.changedTouches[0].clientX - touchStartX.current;
      if (Math.abs(dx) > SWIPE_THRESHOLD) {
        // Swiping left means "next" in LTR and "previous" in RTL.
        const step = dx < 0 ? 1 : -1;
        goTo(index + (isRtl ? -step : step));
      }
    }
    touchStartX.current = null;
    setPaused(false);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t('hero.label')}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative w-full overflow-hidden bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C93A3A]"
    >
      <div
        className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(${index * (isRtl ? 100 : -100)}%)` }}
      >
        {SLIDES.map((slide, i) => (
          <div
            key={slide.id}
            className="w-full shrink-0"
            aria-hidden={i !== index}
            inert={i !== index}
          >
            <div className="relative grid min-h-[260px] grid-cols-1 items-center gap-6 px-6 py-6 sm:min-h-[320px] lg:min-h-[344px] lg:grid-cols-2 lg:px-12">
              <div className="z-10 text-white">
                <p className="text-sm tracking-wide text-white/90">{t(slide.eyebrow)}</p>
                <h2 className="mt-4 text-2xl font-semibold leading-tight sm:text-3xl lg:text-5xl">
                  {t(slide.title)}
                </h2>
                <Link
                  href={slide.href}
                  className="mt-6 inline-flex items-center gap-2 border-b border-white pb-1 text-sm font-medium text-white transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  {t('hero.cta')}
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3.5 12h17M14 5.5 20.5 12 14 18.5" />
                  </svg>
                </Link>
              </div>

              <div className="relative h-40 sm:h-56 lg:h-64">
                <Image
                  src="/images/hero-iphone-14.jpg"
                  alt={t('hero.imageAlt')}
                  fill
                  priority={i === 0}
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  loading={i === 0 ? undefined : 'lazy'}
                  sizes="(max-width: 640px) 55vw, (max-width: 1024px) 35vw, 340px"
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
        {SLIDES.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            aria-label={t('hero.goTo', { index: i + 1 })}
            aria-current={i === index ? 'true' : undefined}
            onClick={() => goTo(i)}
            className="grid h-11 w-11 place-items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span
              aria-hidden="true"
              className={
                i === index
                  ? 'h-3 w-3 rounded-full border-2 border-white bg-[#C93A3A]'
                  : 'h-2.5 w-2.5 rounded-full bg-white/50 transition-colors hover:bg-white/80'
              }
            />
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {t('hero.slideStatus', { index: index + 1, count })}
      </p>
    </section>
  );
}
