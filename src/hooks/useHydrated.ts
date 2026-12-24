'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** True only after hydration; persisted stores must not render before it. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
