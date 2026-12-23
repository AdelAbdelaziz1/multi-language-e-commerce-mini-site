'use client';

import Image from 'next/image';
import { useId } from 'react';
import { tintRamp } from '@/lib/variant-tint';

type Props = {
  src: string;
  alt: string;
  /** Swatch colour to apply. Ignored when the variant has its own photo. */
  tintHex?: string | null;
  sizes: string;
  priority?: boolean;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
};

/**
 * One product photo, optionally recoloured for the selected colour variant.
 * The transform is an inline SVG filter so it only touches the image pixels and
 * leaves the panel behind it alone.
 */
export function TintedProductImage({
  src,
  alt,
  tintHex,
  sizes,
  priority,
  fill = true,
  width,
  height,
  className,
}: Props) {
  const rawId = useId();
  const filterId = `tint-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const ramp = tintRamp(tintHex);
  const style = ramp ? { filter: `url(#${filterId})` } : undefined;

  return (
    <>
      {ramp && (
        <svg aria-hidden="true" focusable="false" width="0" height="0" className="pointer-events-none absolute size-0">
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues={ramp.r.join(' ')} />
              <feFuncG type="table" tableValues={ramp.g.join(' ')} />
              <feFuncB type="table" tableValues={ramp.b.join(' ')} />
            </feComponentTransfer>
          </filter>
        </svg>
      )}
      <Image
        src={src}
        alt={alt}
        fill={fill}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        sizes={sizes}
        priority={priority}
        style={style}
        className={className}
      />
    </>
  );
}
