'use client';

import { useTranslations } from 'next-intl';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations('common');
  return (
    <div role="alert" className="mx-auto flex flex-col items-center gap-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">{t('errorTitle')}</h1>
      <button type="button" onClick={reset} className="rounded bg-[#DB4444] px-8 py-3 text-white">
        {t('retry')}
      </button>
    </div>
  );
}
