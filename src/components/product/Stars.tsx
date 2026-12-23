import { useId } from 'react';
import { useTranslations } from 'next-intl';

const STAR = 'M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15l-5.3 3 1.1-6L1.4 7.8l6-.8L10 1.5z';

export function Stars({ rating, reviews }: { rating: number; reviews: number }) {
  const id = useId();
  const t = useTranslations('product');
  return (
    <span
      className="flex items-center gap-2"
      role="img"
      aria-label={t('rated', { rating, reviews })}
    >
      <span className="flex" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => {
          const fill = Math.min(1, Math.max(0, rating - i)) * 100;
          return (
            <svg key={i} viewBox="0 0 20 20" className="size-5">
              <defs>
                <clipPath id={`${id}-${i}`}>
                  <rect width={(fill / 100) * 20} height="20" />
                </clipPath>
              </defs>
              <path d={STAR} fill="#D1D1D1" />
              <path d={STAR} fill="#FFAD33" clipPath={`url(#${id}-${i})`} />
            </svg>
          );
        })}
      </span>
      <span className="text-sm text-black/60">({reviews})</span>
    </span>
  );
}
