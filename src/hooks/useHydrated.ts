'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** True once the client has hydrated. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
