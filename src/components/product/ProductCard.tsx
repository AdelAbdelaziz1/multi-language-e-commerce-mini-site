'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { localName } from '@/lib/localize';
import { Link } from '@/i18n/navigation';
import type { Product } from '@/lib/products';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { cartAdded } from '@/store/cartSlice';
import { wishlistToggled } from '@/store/wishlistSlice';
import { Stars } from './Stars';
import { useQuickView } from '@/context/QuickViewProvider';

export function ProductCard({
  product,
  className = '',
  inlineMeta = false,
}: {
  product: Product;
  className?: string;
  /** Price and rating on one line, as in the Explore grid. */
  inlineMeta?: boolean;
}) {
  const t = useTranslations('product');
  const locale = useLocale();
  const tCart = useTranslations('cart');
  const tToast = useTranslations('toast');
  const { open: openQuickView } = useQuickView();
  const dispatch = useAppDispatch();
  const inWishlist = useAppSelector((state) =>
    state.wishlist.items.some((item) => item.id === product.id),
  );
  const [added, setAdded] = useState(false);

  const hasDiscount = typeof product.oldPrice === 'number' && product.oldPrice > product.price;
  const discount = hasDiscount
    ? Math.round((1 - product.price / (product.oldPrice as number)) * 100)
    : 0;

  const handleWishlist = () => {
    if (inWishlist) toast(tToast('wishlistRemoved'));
    else toast.success(tToast('wishlistAdded'));
    dispatch(
      wishlistToggled({
        id: product.id,
        title: product.name,
        titleAr: product.nameAr,
        price: product.price,
        image: product.image,
      }),
    );
  };

  const handleAdd = () => {
    dispatch(
      cartAdded({
        product: {
          id: product.id,
          title: product.name,
          titleAr: product.nameAr,
          price: product.price,
          image: product.image,
        },
      }),
    );
    toast.success(tCart('itemAdded'));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className={`group relative flex h-full flex-col ${className}`}>
      {/* Covers the whole card so a click anywhere opens the product. The image and
          title links stay for keyboard and screen readers; the buttons sit above it. */}
      <Link
        href={`/product/${product.id}`}
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 z-0 rounded"
      />
      <div className="relative grid aspect-[27/25] place-items-center overflow-hidden rounded bg-[#F5F5F5]">
        {discount > 0 && (
          <span className="absolute start-3 top-3 rounded bg-[#DB4444] px-2 py-1 text-xs font-medium text-white">
            <span dir="ltr">-{discount}%</span>
          </span>
        )}

        {discount === 0 && product.isNew && (
          <span className="absolute start-3 top-3 rounded bg-[#00FF66] px-2 py-1 text-xs font-medium text-black">
            {t('new')}
          </span>
        )}

        {/* Design frame 568: 34px circles, 8px apart, 12px from the top-right corner. */}
        <div className="absolute end-3 top-3 z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={inWishlist ? t('removeFromWishlist') : t('addToWishlist')}
            aria-pressed={inWishlist}
            className={`grid size-[34px] place-items-center rounded-full bg-white transition hover:bg-[#DB4444] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] ${
              inWishlist ? 'text-[#DB4444]' : ''
            }`}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill={inWishlist ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20s-7-4.4-7-9a4 4 0 017-2.6A4 4 0 0119 11c0 4.6-7 9-7 9z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={t('quickViewLabel', { name: localName(product, locale) })}
            className="grid size-[34px] place-items-center rounded-full bg-white transition hover:bg-[#DB4444] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M2.5 12S6 6.2 12 6.2 21.5 12 21.5 12 18 17.8 12 17.8 2.5 12 2.5 12z" strokeLinejoin="round" />
              <circle cx="12" cy="12" r="2.6" />
            </svg>
          </button>
        </div>

        <Link href={`/product/${product.id}`} className="block h-full w-full">
          <Image
            src={product.image}
            alt={localName(product, locale)}
            fill
            sizes="(max-width: 639px) 45vw, (max-width: 1023px) 30vw, 270px"
            draggable={false}
            className="object-contain p-6 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </Link>

        <button
          type="button"
          onClick={handleAdd}
          className="absolute inset-x-0 bottom-0 z-10 h-[41px] bg-black text-sm font-medium text-white transition-transform duration-200 motion-reduce:transition-none [@media(hover:hover)]:translate-y-full [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-focus-within:translate-y-0"
        >
          {added ? tCart('itemAdded') : t('addToCart')}
        </button>
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <h3 className="line-clamp-2 text-base font-medium">
          <Link href={`/product/${product.id}`} className="hover:underline">
            {localName(product, locale)}
          </Link>
        </h3>

        {/* Pushed to the bottom so prices line up across a row with uneven names. */}
        <div className="mt-auto pt-1">
          <div className={inlineMeta ? 'flex flex-wrap items-center gap-x-2 gap-y-1' : ''}>
            <p className="flex items-center gap-3 text-base">
              <span className="font-medium text-[#DB4444]">${product.price.toFixed(2)}</span>
              {hasDiscount && (
                <span className="text-black/60 line-through">${(product.oldPrice as number).toFixed(2)}</span>
              )}
            </p>
            <div className={inlineMeta ? '' : 'mt-1'}>
              <Stars rating={product.rating} reviews={product.reviews} />
            </div>
          </div>

          {/* Reserved so cards with and without a "new" badge keep their prices aligned. */}
          <div className="mt-2 min-h-5" />
        </div>
      </div>
    </article>
  );
}
