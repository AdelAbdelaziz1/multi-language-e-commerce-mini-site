'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

const SHOW_AFTER = 400; // px

export function ScrollToTop() {
  const t = useTranslations('common');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label={t('scrollToTop')}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={
        'fixed end-4 z-50 grid size-[46px] place-items-center rounded-full bg-[#F5F5F5] text-black shadow-md ' +
        'bottom-[max(1rem,env(safe-area-inset-bottom))] sm:end-6 sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] ' +
        'transition duration-300 hover:bg-[#DB4444] hover:text-white active:scale-95 ' +
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] ' +
        (visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0')
      }
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 20V4M6 10l6-6 6 6" />
      </svg>
    </button>
  );
}
