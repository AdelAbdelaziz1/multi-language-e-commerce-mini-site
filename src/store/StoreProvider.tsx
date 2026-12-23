'use client';

import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { makeStore } from './index';
import { cartHydrated } from './cartSlice';
import { wishlistHydrated } from './wishlistSlice';
import { STORAGE_KEYS } from '@/lib/storage-keys';

const STORAGE_KEY = STORAGE_KEYS.store;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(makeStore);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { cart?: unknown; wishlist?: unknown };
        if (saved.cart) store.dispatch(cartHydrated(saved.cart as never));
        if (saved.wishlist) store.dispatch(wishlistHydrated(saved.wishlist as never));
      }
    } catch {
      /* ignore corrupt storage */
    }

    const unsubscribe = store.subscribe(() => {
      const { cart, wishlist } = store.getState();
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart, wishlist }));
      } catch {
        /* ignore quota errors */
      }
    });

    return unsubscribe;
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
