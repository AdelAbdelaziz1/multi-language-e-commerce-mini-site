'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { localName } from '@/lib/localize';
import type { Product } from '@/lib/products';
import { toast } from 'sonner';
import { useAppDispatch } from '@/store/hooks';
import { cartAdded } from '@/store/cartSlice';
import { wishlistRemoved } from '@/store/wishlistSlice';
import { Stars } from '@/components/product/Stars';
import { useQuickView } from '@/context/QuickViewProvider';

const roundBtn =
  'absolute end-3 top-3 z-10 grid size-[34px] place-items-center rounded-full bg-white text-black transition hover:bg-[#DB4444] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]';

export function WishlistCard({
  product,
  variant,
  onRemove,
}: {
  product: Product;
  variant: 'wishlist' | 'recommend';
  onRemove?: (product: Product) => void;
}) {
  const t = useTranslations('wishlist');
  const locale = useLocale();
  const dispatch = useAppDispatch();
  const { open: openQuickView } = useQuickView();
  const [added, setAdded] = useState(false);

  const hasDiscount = typeof product.oldPrice === 'number' && product.oldPrice > product.price;
  const discount = hasDiscount
    ? Math.round((1 - product.price / (product.oldPrice as number)) * 100)
    : 0;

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
    toast.success(t('added'));
    // From the wishlist this is a move; a recommendation is only added.
    if (variant === 'wishlist') {
      dispatch(wishlistRemoved(product.id));
      return;
    }
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className="group flex h-full w-full flex-col gap-4">
      <div className="relative aspect-[27/25] overflow-hidden rounded bg-[#F5F5F5]">
        {discount > 0 && (
          <span className="absolute start-3 top-3 z-10 rounded bg-[#DB4444] px-2 py-1 text-xs font-medium text-white">
            <span dir="ltr">-{discount}%</span>
          </span>
        )}
        {discount === 0 && product.isNew && (
          <span className="absolute start-3 top-3 z-10 rounded bg-[#00FF66] px-2 py-1 text-xs font-medium text-black">
            {t('new')}
          </span>
        )}

        {variant === 'wishlist' ? (
          <button
            type="button"
            aria-label={t('removeLabel', { name: localName(product, locale) })}
            onClick={() => onRemove?.(product)}
            className={roundBtn}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" />
            </svg>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={t('quickViewLabel', { name: localName(product, locale) })}
            className={roundBtn}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        )}

        <div className="absolute inset-0 grid place-items-center p-8 pb-14">
          <Image
            src={product.image}
            alt=""
            width={190}
            height={180}
            className="max-h-full w-auto object-contain mix-blend-multiply"
          />
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="absolute inset-x-0 bottom-0 flex h-[41px] items-center justify-center gap-2 bg-black text-sm text-white transition-colors hover:bg-[#DB4444] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          {added ? t('added') : t('addToCart')}
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="line-clamp-2 min-h-[3rem] text-base font-medium text-black">{localName(product, locale)}</h3>
        <p className="flex gap-3 text-base font-medium">
          <span className="text-[#DB4444]" dir="ltr">
            ${product.price.toFixed(2)}
          </span>
          {hasDiscount && (
            <s className="text-black/60" dir="ltr">
              ${(product.oldPrice as number).toFixed(2)}
            </s>
          )}
        </p>
        {variant === 'recommend' && <Stars rating={product.rating} reviews={product.reviews} />}
      </div>
    </article>
  );
}
