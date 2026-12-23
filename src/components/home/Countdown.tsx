'use client';

import { useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';

type Parts = { days: string; hours: string; minutes: string; seconds: string };

function split(total: number): Parts {
  const days = Math.floor(total / 86400000);
  const hours = Math.floor((total % 86400000) / 3600000);
  const minutes = Math.floor((total % 3600000) / 60000);
  const seconds = Math.floor((total % 60000) / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return { days: pad(days), hours: pad(hours), minutes: pad(minutes), seconds: pad(seconds) };
}

const ZERO: Parts = { days: '00', hours: '00', minutes: '00', seconds: '00' };

function everySecond(onChange: () => void) {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
}

export function Countdown({ endDate }: { endDate: string }) {
  const t = useTranslations('flashSales');
  const end = new Date(endDate).getTime();
  // Whole seconds left; null on the server, which has no live clock to show.
  const left = useSyncExternalStore(
    everySecond,
    () => Math.max(0, Math.floor((end - Date.now()) / 1000)),
    () => null,
  );
  const parts: Parts | null = left === null ? null : split(left * 1000);

  // The sale end date is fixed so the server and the client agree on it, which
  // means it eventually passes. Show that plainly instead of a row of zeroes.
  const ended =
    parts !== null &&
    parts.days === ZERO.days &&
    parts.hours === ZERO.hours &&
    parts.minutes === ZERO.minutes &&
    parts.seconds === ZERO.seconds;

  if (ended) {
    return <p className="text-sm font-medium text-black/70">{t('ended')}</p>;
  }

  const cells = [
    { key: 'days', label: t('days'), value: parts?.days },
    { key: 'hours', label: t('hours'), value: parts?.hours },
    { key: 'minutes', label: t('minutes'), value: parts?.minutes },
    { key: 'seconds', label: t('seconds'), value: parts?.seconds },
  ];

  return (
    <div className="flex items-end gap-3" role="timer" aria-live="off">
      {cells.map((cell, index) => (
        <div key={cell.key} className="flex items-end gap-3">
          <div className="text-center">
            <p className="text-xs text-black/70">{cell.label}</p>
            <p className="font-display text-3xl font-bold tabular-nums text-black">
              {cell.value ?? '--'}
            </p>
          </div>
          {index < cells.length - 1 && (
            <span aria-hidden="true" className="mb-1 flex flex-col gap-2">
              <i className="block size-1 rounded-full bg-[#E07575]" />
              <i className="block size-1 rounded-full bg-[#E07575]" />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
