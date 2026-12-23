'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * True only after the client has hydrated. Persisted stores read from
 * localStorage, which the server cannot see, so anything rendered from them
 * must wait for this or the markup will not match on hydration.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
