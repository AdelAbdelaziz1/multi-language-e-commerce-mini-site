'use client';

import { useCallback, useEffect, useState } from 'react';
import type { VariantCatalog } from '@/lib/variants';

export type VariantsState = {
  status: 'loading' | 'ready' | 'error';
  catalog: VariantCatalog | null;
  reload: () => void;
};

/**
 * Reads the store's variant API for one product. It runs on the client only, so
 * the page shell still renders and streams while the pickers load.
 */
export function useVariants(productId: string): VariantsState {
  // The answer is stored with the request it belongs to, so a stale product's
  // colours are never shown while the next one loads.
  const [result, setResult] = useState<{ key: string; catalog: VariantCatalog | null } | null>(null);
  const [attempt, setAttempt] = useState(0);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    // The quick-view host is mounted on every page with no product selected.
    // An empty id used to request /api/products/variants and log a 404 on each load.
    if (!productId) return;

    const controller = new AbortController();
    const key = `${productId}:${attempt}`;

    fetch(`/api/products/${encodeURIComponent(productId)}/variants`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
      .then((response) => {
        if (!response.ok) throw new Error(`variants ${response.status}`);
        return response.json() as Promise<VariantCatalog>;
      })
      .then((data) => setResult({ key, catalog: data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.warn('[variants] could not load', error);
        setResult({ key, catalog: null });
      });

    return () => controller.abort();
  }, [productId, attempt]);

  const current = productId && result?.key === `${productId}:${attempt}` ? result : null;
  const catalog = current?.catalog ?? null;
  const status = !current ? 'loading' : catalog ? 'ready' : 'error';

  return { status, catalog, reload };
}
