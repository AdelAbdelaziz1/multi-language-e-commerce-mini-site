'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { localName } from '@/lib/localize';
import { Link } from '@/i18n/navigation';
import type { Product } from '@/lib/products';
import type { CartInput, WishlistInput } from '@/lib/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectWishlistItems,
  wishlistCleared,
  wishlistRemoved,
  wishlistToggled,
} from '@/store/wishlistSlice';
import { cartAdded } from '@/store/cartSlice';
import { useHydrated } from '@/hooks/useHydrated';
import { WishlistCard } from './WishlistCard';

const outlineBtn =
  'rounded border border-black/50 px-6 py-3 text-sm font-medium text-black transition sm:px-12 sm:py-4 sm:text-base hover:border-[#DB4444] hover:bg-[#DB4444] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/50 disabled:hover:bg-transparent disabled:hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]';

export function WishlistSection({ catalog }: { catalog: Product[] }) {
  const t = useTranslations('wishlist');
  const locale = useLocale();
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectWishlistItems);
  const remove = (id: string) => dispatch(wishlistRemoved(id));
  const toggle = (product: WishlistInput) => dispatch(wishlistToggled(product));
  const clear = () => dispatch(wishlistCleared());
  const addToCart = (product: CartInput, qty?: number) => dispatch(cartAdded({ product, qty }));
  const hydrated = useHydrated();

  const byId = useMemo(() => new Map(catalog.map((product) => [product.id, product])), [catalog]);
  const resolved = useMemo(
    () =>
      items.map<Product>((item) => {
        const found = byId.get(item.id);
        if (found) return found;
        return {
          id: item.id,
          name: item.title,
          nameAr: item.titleAr,
          image: item.image,
          price: item.price,
          rating: 0,
          reviews: 0,
          category: '',
        };
      }),
    [items, byId],
  );

  const [message, setMessage] = useState<{ text: string; undoId?: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const notify = (text: string, undoId?: string) => {
    clearTimeout(timer.current);
    setMessage({ text, undoId });
    timer.current = setTimeout(() => setMessage(null), 5000);
  };

  const handleRemove = (product: Product) => {
    remove(product.id);
    notify(t('removed', { name: localName(product, locale) }), product.id);
  };

  const moveAll = () => {
    const count = resolved.length;
    resolved.forEach((product) =>
      addToCart({ id: product.id, title: product.name, titleAr: product.nameAr, price: product.price, image: product.image }),
    );
    clear();
    notify(t('moved', { count }));
  };

  const handleUndo = () => {
    const product = resolved.find((item) => item.id === message?.undoId);
    if (product) {
      toggle({ id: product.id, title: product.name, titleAr: product.nameAr, price: product.price, image: product.image });
    }
    setMessage(null);
  };

  return (
    <section aria-labelledby="wishlist-title" className="mx-auto w-full max-w-[1170px] px-4 pt-10 sm:px-6 xl:px-0">
      <div className="flex items-center justify-between gap-4">
        <h1 id="wishlist-title" className="text-lg sm:text-xl">
          {t('title')} ({hydrated ? items.length : 0})
        </h1>
        <button
          type="button"
          onClick={moveAll}
          disabled={!hydrated || items.length === 0}
          className={outlineBtn}
        >
          {t('moveAll')}
        </button>
      </div>

      <div role="status" aria-live="polite" className="mt-4 min-h-6">
        {message && (
          <p className="flex flex-wrap items-center gap-3 text-sm text-black/70">
            {message.text}
            {message.undoId && (
              <button
                type="button"
                onClick={handleUndo}
                className="font-medium text-[#DB4444] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
              >
                {t('undo')}
              </button>
            )}
          </p>
        )}
      </div>

      {!hydrated ? (
        <ul aria-hidden="true" className="mt-6 grid animate-pulse grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-[30px]">
          {Array.from({ length: 4 }, (_, i) => (
            <li key={i}>
              <div className="aspect-[27/25] rounded bg-[#F5F5F5]" />
              <div className="mt-4 h-5 w-3/4 rounded bg-[#F5F5F5]" />
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-4 rounded bg-[#F5F5F5] px-6 py-16 text-center">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-12 text-black/60" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
            <path d="M12 20.5s-8-4.9-8-10.7A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.8-8 10.7-8 10.7z" />
          </svg>
          <p className="text-lg font-medium text-black">{t('empty')}</p>
          <p className="max-w-sm text-sm text-black/60">{t('emptyHint')}</p>
          <Link
            href="/"
            className="rounded bg-[#DB4444] px-10 py-3 text-base font-medium text-white transition hover:bg-[#A82F2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
          >
            {t('continue')}
          </Link>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-[30px]">
          {resolved.map((product) => (
            <li key={product.id} className="min-w-0">
              <WishlistCard product={product} variant="wishlist" onRemove={handleRemove} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
