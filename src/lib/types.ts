export type CartLine = {
  /** Product id plus the picked variant, so two colours are two lines. */
  key: string;
  id: string;
  title: string;
  titleAr?: string;
  price: number;
  image: string;
  qty: number;
  colorId?: string;
  colorName?: string;
  colorNameAr?: string;
  colorHex?: string;
  sizeId?: string;
  sizeLabel?: string;
};

export type WishlistItem = {
  id: string;
  title: string;
  titleAr?: string;
  price: number;
  image: string;
};

/** The minimum a store needs to add a product. The variant fields are optional. */
export type CartInput = Omit<CartLine, 'qty' | 'key'>;
export type WishlistInput = WishlistItem;
