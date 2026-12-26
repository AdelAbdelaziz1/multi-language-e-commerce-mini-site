'use client';

import { useLocale, useTranslations } from 'next-intl';
import { orderSizes, type VariantCatalog } from '@/lib/variants';

type Props = {
  catalog: VariantCatalog | null;
  status: 'loading' | 'ready' | 'error';
  colorId: string | null;
  sizeId: string | null;
  onColor: (id: string) => void;
  onSize: (id: string) => void;
  onRetry?: () => void;
  compact?: boolean;
};

/** Colour and size pickers, shared by the product page and the quick view. */
export function VariantPicker({
  catalog,
  status,
  colorId,
  sizeId,
  onColor,
  onSize,
  onRetry,
  compact = false,
}: Props) {
  const t = useTranslations('product');
  const locale = useLocale();
  const labelCls = compact ? 'text-sm text-black/70' : 'text-xl tracking-[0.03em] text-black';

  if (status === 'error') {
    return (
      <div className="flex flex-wrap items-center gap-3 text-sm text-[#DB4444]">
        <span role="alert">{t('variantsError')}</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="rounded border border-[#DB4444] px-3 py-1 font-medium transition hover:bg-[#DB4444] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
          >
            {t('retry')}
          </button>
        )}
      </div>
    );
  }

  if (status === 'loading' || !catalog) {
    return (
      <div aria-busy="true" aria-live="polite" className="flex flex-col gap-4">
        <span className="sr-only">{t('variantsLoading')}</span>
        <div aria-hidden="true" className="flex items-center gap-6">
          <span className={`h-4 w-16 animate-pulse rounded bg-black/10 ${compact ? '' : 'h-5 w-20'}`} />
          <span className="size-5 animate-pulse rounded-full bg-black/10" />
          <span className="size-5 animate-pulse rounded-full bg-black/10" />
        </div>
        {!compact && (
          <div aria-hidden="true" className="flex items-center gap-6">
            <span className="h-5 w-14 animate-pulse rounded bg-black/10" />
            <span className="h-8 w-8 animate-pulse rounded bg-black/10" />
            <span className="h-8 w-8 animate-pulse rounded bg-black/10" />
            <span className="h-8 w-8 animate-pulse rounded bg-black/10" />
          </div>
        )}
      </div>
    );
  }

  const colors = catalog.colors;
  const sizes = orderSizes(catalog.sizes);

  return (
    <>
      {colors.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className={labelCls}>{t('colourLabel')}</span>
          <div className="flex items-center gap-3" role="radiogroup" aria-label={t('colourLabel')}>
            {colors.map((color) => {
              const selected = color.id === colorId;
              const name = locale === 'ar' ? color.nameAr : color.name;
              return (
                <button
                  key={color.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={
                    color.inStock ? t('colourValue', { value: name }) : t('colourUnavailable', { value: name })
                  }
                  disabled={!color.inStock}
                  onClick={() => onColor(color.id)}
                  className={`relative grid size-6 place-items-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] ${
                    selected
                      ? 'ring-2 ring-black ring-offset-2'
                      : 'ring-1 ring-black/15 hover:scale-110'
                  } ${color.inStock ? '' : 'cursor-not-allowed opacity-45 hover:scale-100'}`}
                >
                  <span className="size-4 rounded-full" style={{ backgroundColor: color.hex }} />
                  {!color.inStock && (
                    <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
                      <span className="h-px w-7 rotate-45 bg-black/60" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className={labelCls}>{t('sizeLabel')}</span>
          <div className="flex items-center gap-3" role="radiogroup" aria-label={t('sizeLabel')}>
            {sizes.map((size) => {
              const selected = size.id === sizeId;
              return (
                <button
                  key={size.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={
                    size.inStock ? size.label : t('sizeUnavailable', { value: size.label })
                  }
                  disabled={!size.inStock}
                  onClick={() => onSize(size.id)}
                  className={`grid h-9 min-w-9 place-items-center rounded border px-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] ${
                    selected
                      ? 'border-[#DB4444] bg-[#DB4444] text-white'
                      : size.inStock
                        ? 'border-black/40 text-black hover:border-black'
                        : 'cursor-not-allowed border-dashed border-black/30 bg-black/5 text-black/40'
                  }`}
                >
                  <span dir="ltr" className="inline-block">
                    {size.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
