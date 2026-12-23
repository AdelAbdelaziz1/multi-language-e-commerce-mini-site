'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

/**
 * Server actions redirect with `?toast=login|logout`, so the message survives
 * the navigation. The flag is removed from the URL once it has fired.
 */
export function ToastWatcher() {
  const t = useTranslations('toast');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const flag = params.get('toast');
    if (flag !== 'login' && flag !== 'logout') return;

    toast.success(t(flag));

    params.delete('toast');
    const query = params.toString();
    window.history.replaceState(
      {},
      '',
      window.location.pathname + (query ? `?${query}` : '') + window.location.hash,
    );
  }, [t]);

  return null;
}
