import 'server-only';
import { getProduct } from '@/services/products';
import type { VariantCatalog, VariantColor, VariantSize } from '@/lib/variants';

/**
 * The variant catalogue.
 *
 * FakeStoreAPI has no colour or size data, so this module owns the demo
 * inventory and is the single source of truth for it: the public route
 * (`/api/products/[id]/variants`), the product page and the checkout validation
 * all read from here. Pointing the store at a real inventory service means
 * replacing this file, not the components.
 */

type Palette = { id: string; hex: string; name: string; nameAr: string };

const CLOTHING_PALETTE: Palette[] = [
  { id: 'black', hex: '#2F2E30', name: 'Black', nameAr: 'أسود' },
  { id: 'navy', hex: '#1E3A5F', name: 'Navy', nameAr: 'كحلي' },
  { id: 'olive', hex: '#6B7A4B', name: 'Olive', nameAr: 'زيتي' },
  { id: 'burgundy', hex: '#6D2E3A', name: 'Burgundy', nameAr: 'نبيتي' },
  { id: 'sand', hex: '#C9B79C', name: 'Sand', nameAr: 'رملي' },
];

const ELECTRONICS_PALETTE: Palette[] = [
  { id: 'graphite', hex: '#3A3A3C', name: 'Graphite', nameAr: 'رمادي داكن' },
  { id: 'silver', hex: '#C7C7CC', name: 'Silver', nameAr: 'فضي' },
  { id: 'blue', hex: '#2F5D8A', name: 'Blue', nameAr: 'أزرق' },
];

const JEWELLERY_PALETTE: Palette[] = [
  { id: 'gold', hex: '#D4AF37', name: 'Gold', nameAr: 'ذهبي' },
  { id: 'silver', hex: '#B8B8B8', name: 'Silver', nameAr: 'فضي' },
  { id: 'rose-gold', hex: '#B76E79', name: 'Rose gold', nameAr: 'ذهبي وردي' },
];

const GENERAL_PALETTE: Palette[] = [
  { id: 'black', hex: '#2F2E30', name: 'Black', nameAr: 'أسود' },
  { id: 'blue', hex: '#A0BCE0', name: 'Sky blue', nameAr: 'أزرق فاتح' },
  { id: 'red', hex: '#DB4444', name: 'Red', nameAr: 'أحمر' },
  { id: 'green', hex: '#184A48', name: 'Deep green', nameAr: 'أخضر داكن' },
];

const CLOTHING = new Set(["women's clothing", "men's clothing"]);
const SIZE_RUN = ['XS', 'S', 'M', 'L', 'XL'];
const DEFAULT_SIZE_INDEX = 2;

function paletteFor(category: string) {
  if (CLOTHING.has(category)) return CLOTHING_PALETTE;
  if (category === 'electronics') return ELECTRONICS_PALETTE;
  if (category === 'jewelery') return JEWELLERY_PALETTE;
  return GENERAL_PALETTE;
}

/** Stable per product: the same id always gets the same colours and stock. */
function seedOf(productId: string) {
  let hash = 0;
  for (let i = 0; i < productId.length; i += 1) hash = (hash * 31 + productId.charCodeAt(i)) % 9973;
  return hash;
}

function colorsFor(productId: string, category: string): VariantColor[] {
  const palette = paletteFor(category);
  const seed = seedOf(productId);
  const count = palette.length >= 3 ? 2 + (seed % 2) : palette.length;

  return Array.from({ length: count }, (_, index) => {
    const entry = palette[(seed + index) % palette.length];
    return {
      id: entry.id,
      hex: entry.hex,
      name: entry.name,
      nameAr: entry.nameAr,
      // No per-colour photo exists upstream. A real catalogue can return one here
      // and the pickers swap the image instead of tinting it.
      image: null,
      inStock: index === 0 || (seed + index) % 7 !== 0,
    };
  });
}

function sizesFor(productId: string, category: string): VariantSize[] {
  if (!CLOTHING.has(category)) return [];
  const seed = seedOf(productId);
  return SIZE_RUN.map((label, index) => ({
    id: label.toLowerCase(),
    label,
    inStock: index === DEFAULT_SIZE_INDEX || (seed + index) % 9 !== 0,
  }));
}

export async function getVariantCatalog(productId: string): Promise<VariantCatalog | null> {
  const product = await getProduct(productId);
  if (!product) return null;

  const colors = colorsFor(product.id, product.category);
  const sizes = sizesFor(product.id, product.category);

  return {
    productId: product.id,
    colors,
    sizes,
    defaults: {
      colorId: colors[0]?.id ?? null,
      sizeId: sizes[DEFAULT_SIZE_INDEX]?.id ?? sizes[0]?.id ?? null,
    },
  };
}
