import type { ApiProduct, Product } from '@/lib/products';
import { CATEGORIES } from '@/lib/categories';
import { PRODUCT_DESCRIPTIONS_AR, PRODUCT_NAMES_AR } from '@/lib/localize';
import { getJson, API } from '@/services/http';
import { CATALOG_SNAPSHOT } from '@/lib/catalog-snapshot';

/** FakeStoreAPI has no discount field, so the flash-sale saving is derived. */
const DISCOUNT = 1.35;

function toProduct(api: ApiProduct): Product {
  return {
    id: String(api.id),
    name: api.title,
    nameAr: PRODUCT_NAMES_AR[api.id],
    image: api.image,
    price: api.price,
    oldPrice: Math.round(api.price * DISCOUNT * 100) / 100,
    rating: api.rating?.rate ?? 4,
    reviews: api.rating?.count ?? 0,
    category: api.category,
    description: api.description,
    // The Arabic overlay is keyed by FakeStoreAPI id, so it only applies to
    // products that came from FakeStoreAPI.
    descriptionAr: PRODUCT_DESCRIPTIONS_AR[api.id],
  };
}

/** Cached for the lifetime of the server process so pages don't refetch the same list. */
let cache: { at: number; products: Product[] } | null = null;
const CACHE_MS = 5 * 60 * 1000;

async function loadAll(): Promise<Product[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.products;

  let source: ApiProduct[];
  try {
    source = await getJson<ApiProduct[]>(`${API.base}/products`);
  } catch (primaryError) {
    // Same catalogue, same ids, no network. Swapping in an unrelated catalogue
    // here would silently re-point every product id.
    console.warn('[api] fakestoreapi unavailable, serving the bundled catalogue:', (primaryError as Error).message);
    source = CATALOG_SNAPSHOT;
  }
  const products = source.map(toProduct);

  cache = { at: Date.now(), products };
  return products;
}

export async function getProducts(limit?: number): Promise<Product[]> {
  const products = await loadAll();
  return typeof limit === 'number' ? products.slice(0, limit) : products;
}

export async function getProduct(id: string): Promise<Product | null> {
  const products = await getProducts();
  const cached = products.find((product) => product.id === id);
  if (cached) return cached;

  // The list may be shorter than the catalogue (or cached from another moment),
  // so ask for this one product directly before calling it missing.
  if (!/^\d+$/.test(id)) return null;
  try {
    return toProduct(await getJson<ApiProduct>(`${API.base}/products/${id}`));
  } catch {
    return null;
  }
}

export async function getProductsByCategory(slug: string): Promise<Product[]> {
  const category = CATEGORIES.find((entry) => entry.slug === slug);
  if (!category) return [];

  const products = await getProducts();
  return products.filter((product) => product.category === category.apiName);
}

/** There is no sales field in the API, so review count stands in for popularity. */
export async function getBestSellingProducts(limit = 4): Promise<Product[]> {
  const products = await getProducts();
  return [...products]
    .sort((a, b) => b.reviews - a.reviews)
    .slice(0, limit)
    .map((product) => ({ ...product, oldPrice: undefined }));
}

/** The highest-rated items stand in for "today's deals". */
export async function getFlashSaleProducts(limit = 8): Promise<Product[]> {
  const products = await getProducts();
  return [...products].sort((a, b) => b.rating - a.rating).slice(0, limit);
}

/**
 * The "Explore" grid shows undiscounted products, so no old price is derived.
 * `isNew` is a demo flag: the API has no such field yet. Colours and sizes are
 * not derived here at all — they come from the variant API.
 */
export async function getExploreProducts(limit = 16): Promise<Product[]> {
  const products = await getProducts(limit);
  return products.map((product, index) => ({
    ...product,
    oldPrice: undefined,
    isNew: index % 3 === 0,
  }));
}

/** "Just For You" on the wishlist page: a mix the shopper has not picked. */
export async function getJustForYouProducts(limit = 4): Promise<Product[]> {
  const products = await getProducts();
  return products
    .filter((_, index) => index % 2 === 0)
    .slice(0, limit)
    .map((product, index) => ({
      ...product,
      oldPrice: index % 3 === 0 ? product.oldPrice : undefined,
    }));
}

export type ProductDetail = Product & {
  description: string;
  descriptionAr?: string;
};

/** Colours and sizes are not part of this payload: the variant API owns them. */
function detailOf(product: Product): ProductDetail {
  return {
    ...product,
    description: product.description ?? '',
    inStock: true,
  };
}

export async function getProductDetail(id: string): Promise<ProductDetail | null> {
  const product = await getProduct(id);
  return product ? detailOf(product) : null;
}

/** Items from the same category only; the row is shorter when the category is small. */
export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const products = await getProducts();
  return products
    .filter((entry) => entry.id !== product.id && entry.category === product.category)
    .slice(0, limit);
}
