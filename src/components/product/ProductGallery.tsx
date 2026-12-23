'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { TintedProductImage } from './TintedProductImage';

type Props = {
  images: string[];
  title: string;
  /** Colour the photo is recoloured to, until the API returns per-colour photos. */
  tintHex?: string | null;
};

/** The photo sits inside the frame with 27px of breathing room, as in the design. */
const BASE_IMAGE = 'object-contain';

/**
 * The catalogue only carries one photo per product, so the design's thumbnail
 * column is filled with detail crops of that photo instead of invented views.
 */
const DETAIL_VIEWS = [
  { key: 'front', className: BASE_IMAGE },
  { key: 'detail-1', className: `${BASE_IMAGE} origin-[32%_28%] scale-[1.7]` },
  { key: 'detail-2', className: `${BASE_IMAGE} origin-[72%_72%] scale-[1.7]` },
  { key: 'detail-3', className: `${BASE_IMAGE} origin-[50%_50%] scale-[2.3]` },
];

export function ProductGallery({ images, title, tintHex }: Props) {
  const t = useTranslations('product');
  const [active, setActive] = useState(0);

  const views =
    images.length > 1
      ? images.map((src, index) => ({ key: `${src}-${index}`, src, className: BASE_IMAGE }))
      : DETAIL_VIEWS.map((view) => ({ key: view.key, src: images[0], className: view.className }));

  const current = views[active] ?? views[0];

  return (
    <div className="flex w-full shrink-0 flex-col-reverse gap-4 sm:flex-row lg:w-[700px] lg:gap-[30px]">
      {views.length > 1 && (
        <div
          role="group"
          aria-label={t('gallery')}
          className="flex gap-4 overflow-x-auto sm:flex-col sm:overflow-visible"
        >
          {views.map((view, index) => {
            const selected = index === active;
            return (
              <button
                key={view.key}
                type="button"
                onClick={() => setActive(index)}
                aria-label={t('viewImage', { index: index + 1, total: views.length })}
                aria-current={selected}
                className={`relative h-[80px] w-[100px] shrink-0 overflow-hidden rounded bg-[#F5F5F5] transition sm:h-[138px] sm:w-[170px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] ${
                  selected ? 'ring-2 ring-[#DB4444]' : 'ring-1 ring-transparent hover:ring-black/20'
                }`}
              >
                <span className="absolute inset-0 p-2">
                  <span className="relative block h-full w-full">
                    <TintedProductImage
                      src={view.src}
                      alt=""
                      tintHex={tintHex}
                      fill
                      sizes="170px"
                      className={`object-contain ${view.className.replace('object-contain', '')}`}
                    />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="relative h-[300px] w-full overflow-hidden rounded bg-[#F5F5F5] sm:h-[400px] lg:h-[600px] lg:w-[500px] lg:shrink-0">
        <span className="absolute inset-0 p-6 lg:p-[27px]">
          <span className="relative block h-full w-full">
            <TintedProductImage
              src={current.src}
              alt={title}
              tintHex={tintHex}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 500px"
              className={current.className}
            />
          </span>
        </span>
      </div>
    </div>
  );
}
