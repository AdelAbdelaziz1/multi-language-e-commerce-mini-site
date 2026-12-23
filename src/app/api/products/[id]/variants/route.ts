import { NextResponse } from 'next/server';
import { getVariantCatalog } from '@/server/variants/catalog';

/**
 * GET /api/products/1/variants
 * The store's own variant API: colours and sizes for one product, with stock.
 * Both languages ship in the payload, so the response is cacheable and the UI
 * picks the name for the active locale.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const catalog = await getVariantCatalog(id);

  if (!catalog) {
    return NextResponse.json({ error: 'product_not_found', productId: id }, { status: 404 });
  }

  return NextResponse.json(catalog, {
    headers: {
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
