'use client';

import { useTranslations } from 'next-intl';

export function QuantityStepper({
  value,
  onChange,
  label,
  min = 1,
  max = 99,
}: {
  value: number;
  onChange: (next: number) => void;
  label: string;
  min?: number;
  max?: number;
}) {
  const t = useTranslations('cart');
  const btn =
    'grid h-4 w-5 place-items-center text-black transition hover:text-[#DB4444] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-black focus-visible:outline-2 focus-visible:outline-[#DB4444]';

  return (
    <div
      role="group"
      aria-label={t('quantityFor', { name: label })}
      className="inline-flex h-11 w-[72px] items-center justify-between rounded border-[1.5px] border-black/40 px-3"
    >
      <output aria-live="polite" className="text-base tabular-nums text-black">
        <span dir="ltr">{String(value).padStart(2, '0')}</span>
      </output>
      <div className="flex flex-col">
        <button
          type="button"
          aria-label={t('increase')}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className={btn}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="m4 10 4-4 4 4" />
          </svg>
        </button>
        <button
          type="button"
          aria-label={t('decrease')}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className={btn}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </button>
      </div>
    </div>
  );
}
