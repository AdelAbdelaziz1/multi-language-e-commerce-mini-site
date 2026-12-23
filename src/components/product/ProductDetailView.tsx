'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { localName } from '@/lib/localize';
import { pickColor } from '@/lib/variants';
import { useVariants } from '@/hooks/useVariants';
import type { ProductDetail } from '@/services/products';
import { ProductGallery } from './ProductGallery';
import { ProductInfo } from './ProductInfo';

/**
 * Owns the picked variant so the gallery and the pickers stay in sync: choosing
 * a colour swaps the photo (a per-colour photo when the API has one, a tint of
 * the base photo until then).
 */
export function ProductDetailView({
  product,
  children,
}: {
  product: ProductDetail;
  children?: React.ReactNode;
}) {
  const locale = useLocale();
  const { status, catalog, reload } = useVariants(product.id);
  const [pickedColorId, setColorId] = useState<string | null>(null);
  const [pickedSizeId, setSizeId] = useState<string | null>(null);

  const colorId = pickedColorId ?? catalog?.defaults.colorId ?? null;
  const sizeId = pickedSizeId ?? catalog?.defaults.sizeId ?? null;

  const color = pickColor(catalog, colorId);
  const image = color?.image ?? product.image;
  const tintHex = color?.image ? null : color?.hex ?? null;
  const name = localName(product, locale);

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:gap-[70px]">
      <ProductGallery images={[image]} title={name} tintHex={tintHex} />
      <div className="flex flex-1 flex-col">
        <ProductInfo
          product={product}
          catalog={catalog}
          variantsStatus={status}
          colorId={colorId}
          sizeId={sizeId}
          onColor={setColorId}
          onSize={setSizeId}
          onRetryVariants={reload}
        />
        {children}
      </div>
    </div>
  );
}
