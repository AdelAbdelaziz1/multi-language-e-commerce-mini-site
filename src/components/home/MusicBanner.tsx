'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

/** Fixed so the server and the client count down to the same instant. */
const ENDS_AT = '2026-12-31T23:59:59.000Z';

const pad = (value: number) => String(value).padStart(2, '0');

function diff(end: number) {
  const left = Math.max(0, end - Date.now());
  return {
    expired: left === 0,
    values: [
      Math.floor(left / 86400000),
      Math.floor((left / 3600000) % 24),
      Math.floor((left / 60000) % 60),
      Math.floor((left / 1000) % 60),
    ],
  };
}

export function MusicBanner({ href = '/products' }: { href?: string }) {
  const t = useTranslations('musicBanner');
  const [state, setState] = useState<ReturnType<typeof diff> | null>(null);

  useEffect(() => {
    const end = new Date(ENDS_AT).getTime();
    const tick = () => setState(diff(end));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const expired = state?.expired ?? false;
  const labels = [t('days'), t('hours'), t('minutes'), t('seconds')];

  return (
    <section
      aria-labelledby="music-banner-title"
      className="mx-auto w-full max-w-[1170px] px-4 py-12 sm:px-6 xl:px-0"
    >
      <div className="grid overflow-hidden bg-black lg:min-h-[500px] lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col items-start gap-6 p-6 sm:p-10 lg:gap-8 lg:p-14">
          <p className="text-base font-semibold text-[#00FF66]">{t('eyebrow')}</p>

          <h2
            id="music-banner-title"
            className="max-w-[443px] text-3xl font-semibold leading-tight tracking-[0.02em] text-[#FAFAFA] sm:text-4xl lg:text-5xl lg:leading-[60px]"
          >
            {t('title')}
          </h2>

          <div role="timer" aria-label={t('timerLabel')} className="flex gap-3 sm:gap-6">
            {labels.map((label, index) => (
              <div
                key={label}
                className="grid size-[60px] place-content-center rounded-full bg-white text-center text-black sm:size-[62px]"
              >
                <span className="text-lg font-semibold leading-none tabular-nums sm:text-xl">
                  {state ? pad(state.values[index]) : '--'}
                </span>
                <span className="mt-1 text-[10px] leading-none sm:text-[11px]">{label}</span>
              </div>
            ))}
          </div>

          {expired ? (
            <p className="text-base text-white/70">{t('ended')}</p>
          ) : (
            <Link
              href={href}
              className="rounded bg-[#00FF66] px-8 py-3.5 text-base font-medium text-black transition hover:bg-[#00e05a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00FF66] active:scale-[0.98] sm:px-12 sm:py-4"
            >
              {t('cta')}
            </Link>
          )}
        </div>

        <div className="relative flex justify-center px-4 pb-6 sm:px-10 lg:px-8 lg:py-0">
          <Image
            src="/images/music-banner.png"
            alt=""
            width={920}
            height={683}
            sizes="(min-width: 1024px) 600px, (min-width: 640px) 520px, 90vw"
            className="h-auto w-full max-w-[460px] object-contain sm:max-w-[520px] lg:max-w-[600px]"
          />
        </div>
      </div>
    </section>
  );
}
