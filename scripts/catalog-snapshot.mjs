// Refreshes src/lib/catalog-snapshot.ts from FakeStoreAPI. Run: npm run catalog:snapshot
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

export const CATALOG_SNAPSHOT: ApiProduct[] = ${JSON.stringify(products, null, 2)};
`;

await writeFile('src/lib/catalog-snapshot.ts', out);
console.log(`wrote ${products.length} products to src/lib/catalog-snapshot.ts`);
