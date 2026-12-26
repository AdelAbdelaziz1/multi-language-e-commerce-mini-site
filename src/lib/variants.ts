/** Variants come from the store's own API. */

export type VariantColor = {
  id: string;
  hex: string;
  name: string;
  nameAr: string;
  /** A photo for this colour, when the catalogue has one. Null means "tint the base image". */
  image: string | null;
  inStock: boolean;
};

export type VariantSize = {
  id: string;
  label: string;
  inStock: boolean;
};

/** The one size run: smallest first, the order a shopper reads them in. */
export const SIZE_RUN = ['XS', 'S', 'M', 'L', 'XL'] as const;

type SizeLabel = (typeof SIZE_RUN)[number];

/** Everything the catalogue might call a size, mapped to its one label. */
const SIZE_ALIASES: Partial<Record<string, SizeLabel>> = {
  xs: 'XS',
  xsmall: 'XS',
  'extra small': 'XS',
  'صغير جدا': 'XS',
  s: 'S',
  small: 'S',
  'صغير': 'S',
  m: 'M',
  medium: 'M',
  'متوسط': 'M',
  'وسط': 'M',
  l: 'L',
  large: 'L',
  'كبير': 'L',
  xl: 'XL',
  xlarge: 'XL',
  'extra large': 'XL',
  'كبير جدا': 'XL',
};

/** One label per size, so every product shows the same XS / S / M / L / XL run. */
export function normaliseSizeLabel(label: string): string {
  const key = label.trim().toLowerCase().replace(/[\s_-]+/g, ' ').replace(/\.$/, '');
  return SIZE_ALIASES[key] ?? SIZE_ALIASES[key.replace(/ /g, '')] ?? label.trim();
}

/** Canonical order; anything the run does not know keeps its place at the end. */
export function orderSizes(sizes: VariantSize[]): VariantSize[] {
  const rank = (label: string) => {
    const index = SIZE_RUN.indexOf(normaliseSizeLabel(label) as SizeLabel);
    return index === -1 ? SIZE_RUN.length : index;
  };
  return [...sizes].sort((a, b) => rank(a.label) - rank(b.label));
}

export type VariantCatalog = {
  productId: string;
  colors: VariantColor[];
  sizes: VariantSize[];
  defaults: { colorId: string | null; sizeId: string | null };
};

/** A cart line is identified by the product *and* the variant that was picked. */
export function cartLineKey(productId: string, colorId?: string | null, sizeId?: string | null) {
  return `${productId}::${colorId ?? '-'}::${sizeId ?? '-'}`;
}

/** The colour the shopper picked, or the catalogue default when they picked none. */
export function pickColor(catalog: VariantCatalog | null, colorId?: string | null) {
  if (!catalog) return null;
  return (
    catalog.colors.find((color) => color.id === colorId) ??
    catalog.colors.find((color) => color.id === catalog.defaults.colorId) ??
    catalog.colors[0] ??
    null
  );
}

export function pickSize(catalog: VariantCatalog | null, sizeId?: string | null) {
  if (!catalog) return null;
  return (
    catalog.sizes.find((size) => size.id === sizeId) ??
    catalog.sizes.find((size) => size.id === catalog.defaults.sizeId) ??
    catalog.sizes[0] ??
    null
  );
}
