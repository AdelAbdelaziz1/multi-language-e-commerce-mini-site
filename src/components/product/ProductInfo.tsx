'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { localDescription, localName } from '@/lib/localize';
import { pickColor, pickSize, type VariantCatalog } from '@/lib/variants';
import type { ProductDetail } from '@/services/products';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { cartAdded } from '@/store/cartSlice';
import { wishlistToggled } from '@/store/wishlistSlice';
import { Stars } from './Stars';
import { VariantPicker } from './VariantPicker';

type Props = {
  product: ProductDetail;
  catalog: VariantCatalog | null;
  variantsStatus: 'loading' | 'ready' | 'error';
  colorId: string | null;
  sizeId: string | null;
  onColor: (id: string) => void;
  onSize: (id: string) => void;
  onRetryVariants: () => void;
};

export function ProductInfo({
  product,
  catalog,
  variantsStatus,
  colorId,
  sizeId,
  onColor,
  onSize,
  onRetryVariants,
}: Props) {
  const t = useTranslations('product');
  const locale = useLocale();
  const tCart = useTranslations('cart');
  const tToast = useTranslations('toast');
  const dispatch = useAppDispatch();
  const inWishlist = useAppSelector((state) =>
    state.wishlist.items.some((item) => item.id === product.id),
  );

  const description = localDescription(product, locale);

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const color = pickColor(catalog, colorId);
  const size = pickSize(catalog, sizeId);
  const available = (color?.inStock ?? true) && (size?.inStock ?? true);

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
          image: color?.image ?? product.image,
          colorId: color?.id,
          colorName: color?.name,
          colorNameAr: color?.nameAr,
          colorHex: color?.hex,
          sizeId: size?.id,
          sizeLabel: size?.label,
        },
        qty: quantity,
      }),
    );
    toast.success(tCart('itemAdded'));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="flex flex-1 flex-col gap-4">
      <h1 className="text-2xl font-semibold leading-8 tracking-[0.03em] text-black">{localName(product, locale)}</h1>

      <div className="flex flex-wrap items-center gap-4">
        <Stars rating={product.rating} reviews={product.reviews} />
        <span aria-hidden="true" className="h-4 w-px bg-black/30" />
        <span className={`text-sm ${available ? 'text-[#00a651]' : 'text-[#DB4444]'}`}>
          {available ? t('inStock') : t('outOfStock')}
        </span>
      </div>

      <p className="text-2xl tracking-[0.03em] text-black">
        <span dir="ltr">${product.price.toFixed(2)}</span>
      </p>

      {description && (
        <p className="max-w-[420px] text-sm leading-[21px] text-black/90">{description}</p>
      )}

      <hr className="my-2 border-t border-black/30" />

      <VariantPicker
        catalog={catalog}
        status={variantsStatus}
        colorId={colorId}
        sizeId={sizeId}
        onColor={onColor}
        onSize={onSize}
        onRetry={onRetryVariants}
      />

      <div className="mt-2 flex flex-wrap items-stretch gap-4">
        <div className="flex items-stretch">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity <= 1}
            aria-label={tCart('decrease')}
            className="grid h-11 w-10 place-items-center rounded-s border border-black/40 transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
          >
            <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14" />
            </svg>
          </button>
          <input
            type="number"
            value={quantity}
            min={1}
            max={99}
            dir="ltr"
            aria-label={t('quantity')}
            onChange={(event) => {
              const next = Number(event.target.value);
              if (!Number.isNaN(next)) setQuantity(Math.min(99, Math.max(1, Math.trunc(next))));
            }}
            className="h-11 w-16 border-y border-black/40 text-center text-lg font-medium text-black focus:outline-none focus:ring-2 focus:ring-[#DB4444] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(99, value + 1))}
            aria-label={tCart('increase')}
            className="grid h-11 w-10 place-items-center rounded-e border border-black/40 transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
          >
            <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!available}
          className="h-11 rounded bg-[#DB4444] px-10 text-base font-medium text-white transition hover:bg-[#A82F2F] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#DB4444] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
        >
          {added ? tCart('itemAdded') : t('addToCart')}
        </button>

        <button
          type="button"
          onClick={handleWishlist}
          aria-pressed={inWishlist}
          aria-label={inWishlist ? t('removeFromWishlist') : t('addToWishlist')}
          className={`grid size-11 place-items-center rounded border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] ${
            inWishlist
              ? 'border-[#DB4444] bg-[#DB4444]/5 text-[#DB4444]'
              : 'border-black/40 text-black hover:border-black'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill={inWishlist ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 20s-7-4.4-7-9a4 4 0 017-2.6A4 4 0 0119 11c0 4.6-7 9-7 9z" />
          </svg>
        </button>
      </div>

      <p aria-live="polite" className="sr-only">
        {added ? tCart('itemAdded') : ''}
      </p>
    </div>
  );
}
