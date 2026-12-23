'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

const LABELS: Record<string, string> = { en: 'English', ar: 'العربية' };

export function LocaleSwitcher({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const locale = useLocale();
  const t = useTranslations('nav');
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div role="group" aria-label={t('language')} className="flex items-center gap-1">
      {routing.locales.map((next) => {
        const active = next === locale;
        const base =
          'rounded px-2 py-1 text-xs font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
        const toneClass =
          tone === 'dark'
            ? active
              ? 'text-white underline decoration-white/70 underline-offset-4'
              : 'text-white/60 hover:text-white'
            : active
              ? 'text-black underline decoration-black/60 underline-offset-4'
              : 'text-black/60 hover:text-black';

        return (
          <button
            key={next}
            type="button"
            aria-current={active ? 'true' : undefined}
            onClick={() => router.replace(`${pathname}${window.location.search}`, { locale: next })}
            className={`${base} ${toneClass}`}
          >
            {LABELS[next] ?? next.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
