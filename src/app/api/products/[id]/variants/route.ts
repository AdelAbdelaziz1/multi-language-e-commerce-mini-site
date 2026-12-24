import { NextResponse } from 'next/server';
import { getVariantCatalog } from '@/server/variants/catalog';

/** GET /api/products/[id]/variants: colours, sizes and stock for one product. */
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
