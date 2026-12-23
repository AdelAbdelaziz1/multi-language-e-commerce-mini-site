import { ProductGridSkeleton } from './ProductGridSkeleton';

/** Mirrors ProductListing's shell so the swap in does not shift the layout. */
export function ProductListingSkeleton() {
  return (
    <div aria-busy="true" className="mx-auto w-full max-w-[1170px] px-4 py-8 sm:px-6 sm:py-12 xl:px-0">
      <div aria-hidden className="mb-8 flex items-center gap-3">
        <span className="h-4 w-16 animate-pulse rounded bg-black/10" />
        <span className="h-4 w-2 animate-pulse rounded bg-black/10" />
        <span className="h-4 w-24 animate-pulse rounded bg-black/10" />
      </div>

      <div aria-hidden className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <span className="h-10 w-44 animate-pulse rounded bg-black/10" />
        <span className="h-10 w-36 animate-pulse rounded bg-[#F5F5F5]" />
      </div>

      <ProductGridSkeleton />
    </div>
  );
}
