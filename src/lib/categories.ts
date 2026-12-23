/** The four categories FakeStoreAPI actually serves. */
export type ApiCategory = {
  slug: string;
  apiName: string;
};

export const CATEGORIES: ApiCategory[] = [
  { slug: 'womens-clothing', apiName: "women's clothing" },
  { slug: 'mens-clothing', apiName: "men's clothing" },
  { slug: 'electronics', apiName: 'electronics' },
  { slug: 'jewelery', apiName: 'jewelery' },
];

export function getApiCategory(slug: string): ApiCategory | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

/**
 * The sidebar from the Figma file. It lists nine departments, more than the API
 * carries, so the five without products render an empty state on their page
 * rather than a 404. Only the first two show the sub-menu chevron, as designed.
 */
export type SidebarLink = {
  slug: string;
  labelKey: string;
  hasChevron: boolean;
};

export const SIDEBAR_LINKS: SidebarLink[] = [
  { slug: 'womens-fashion', labelKey: 'womens-fashion', hasChevron: true },
  { slug: 'mens-fashion', labelKey: 'mens-fashion', hasChevron: true },
  { slug: 'electronics', labelKey: 'electronics', hasChevron: false },
  { slug: 'home-lifestyle', labelKey: 'home-lifestyle', hasChevron: false },
  { slug: 'medicine', labelKey: 'medicine', hasChevron: false },
  { slug: 'sports-outdoor', labelKey: 'sports-outdoor', hasChevron: false },
  { slug: 'baby-toys', labelKey: 'baby-toys', hasChevron: false },
  { slug: 'groceries-pets', labelKey: 'groceries-pets', hasChevron: false },
  { slug: 'health-beauty', labelKey: 'health-beauty', hasChevron: false },
];

/** Sidebar slugs that map onto a real API category. */
export const SIDEBAR_TO_API: Record<string, string> = {
  'womens-fashion': 'womens-clothing',
  'mens-fashion': 'mens-clothing',
  electronics: 'electronics',
};

/** API category name → key in the `categories` message namespace. */
export const API_TO_LABEL_KEY: Record<string, string> = {
  "women's clothing": 'womens-clothing',
  "men's clothing": 'mens-clothing',
  electronics: 'electronics',
  jewelery: 'jewelery',
};
