export type Product = {
  id: string;
  name: string;
  nameAr?: string;
  image: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  category: string;
  description?: string;
  /** Arabic description, only where the local overlay has one for this exact product. */
  descriptionAr?: string;
  inStock?: boolean;
  /** Demo-only flag until the real API returns it. */
  isNew?: boolean;
};

export type ApiProduct = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
};
