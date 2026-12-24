/** Every localStorage key in one place. */
export const STORAGE_KEYS = {
  /** Redux cart + wishlist snapshot (see store/StoreProvider). */
  store: 'mini-store:v1',
  /** Order history written from the confirmation page. */
  orders: 'exclusive:orders:v1',
  /** The "save this information" billing form at checkout. */
  billing: 'nova-checkout:billing',
  /** The account page profile form. */
  profile: 'nova-account:profile',
} as const;
