import { Suspense } from 'react';
import type { Product } from '@/lib/products';
import { getRelatedProducts } from '@/services/products';
import { RelatedItems } from './RelatedItems';

function RelatedSkeleton() {
  return (
    <section aria-hidden className="mt-16 lg:mt-20">
      <div className="mb-8 h-6 w-40 animate-pulse rounded bg-black/10" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-[30px]">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index}>
            <div className="aspect-[27/25] animate-pulse rounded bg-[#F5F5F5]" />
            <div className="mt-4 h-4 w-4/5 animate-pulse rounded bg-black/10" />
            <div className="mt-2 h-4 w-2/5 animate-pulse rounded bg-black/10" />
          </div>
        ))}
      </div>
    </section>
  );
}

async function Related({ product }: { product: Product }) {
  const related = await getRelatedProducts(product);
  return <RelatedItems products={related} />;
}

/** Streams the related row in, so the product itself paints without waiting for it. */
export function RelatedItemsSection({ product }: { product: Product }) {
  return (
    <Suspense fallback={<RelatedSkeleton />}>
      <Related product={product} />
    </Suspense>
  );
}
