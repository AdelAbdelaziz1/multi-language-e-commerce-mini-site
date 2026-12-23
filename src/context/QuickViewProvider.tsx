'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Product } from '@/lib/products';

type QuickViewValue = {
  product: Product | null;
  isOpen: boolean;
  open: (product: Product) => void;
  close: () => void;
};

const QuickViewContext = createContext<QuickViewValue | null>(null);

export function QuickViewProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<Product | null>(null);

  const value = useMemo<QuickViewValue>(
    () => ({
      product,
      isOpen: product !== null,
      open: (next: Product) => setProduct(next),
      close: () => setProduct(null),
    }),
    [product],
  );

  return <QuickViewContext.Provider value={value}>{children}</QuickViewContext.Provider>;
}

export function useQuickView() {
  const context = useContext(QuickViewContext);
  if (!context) throw new Error('useQuickView must be used inside <QuickViewProvider>');
  return context;
}
