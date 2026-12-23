/**
 * Variants are served by the store's own API (`/api/products/[id]/variants`)
 * because FakeStoreAPI has no colour or size data. Everything here is shared by
 * the route handler, the checkout validation and the pickers.
 */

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
