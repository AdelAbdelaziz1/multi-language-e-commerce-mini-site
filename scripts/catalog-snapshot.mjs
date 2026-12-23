/**
 * Refreshes src/lib/catalog-snapshot.ts from FakeStoreAPI.
 *
 * The snapshot is the catalogue the site serves when the API is unreachable, so
 * it must stay in the same id space as the live API. Run: npm run catalog:snapshot
 */
import { writeFile } from 'node:fs/promises';

const RES = await fetch('https://fakestoreapi.com/products', { headers: { Accept: 'application/json' } });
if (!RES.ok) throw new Error(`fakestoreapi responded ${RES.status}`);
const api = await RES.json();

const products = api
  .map((p) => ({
    id: p.id,
    title: p.title,
    price: p.price,
    description: p.description,
    category: p.category,
    image: p.image,
    rating: { rate: p.rating?.rate ?? 4, count: p.rating?.count ?? 0 },
  }))
  .sort((a, b) => a.id - b.id);

const out = `import type { ApiProduct } from '@/lib/products';

/**
 * The catalogue as it was captured from FakeStoreAPI.
 *
 * The site used to fall back to a second, unrelated catalogue (DummyJSON) when
 * the primary API was unreachable. That silently re-pointed every product id:
 * DummyJSON's id 11 is a different item from FakeStoreAPI's id 11, so a card
 * rendered from one source opened the other source's product. Serving this
 * snapshot instead keeps one catalogue and one id space, online or offline.
 */
export const CATALOG_SNAPSHOT: ApiProduct[] = ${JSON.stringify(products, null, 2)};
`;

await writeFile('src/lib/catalog-snapshot.ts', out);
console.log(`wrote ${products.length} products to src/lib/catalog-snapshot.ts`);
