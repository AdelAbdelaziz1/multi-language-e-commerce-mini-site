/**
 * Every `localStorage` key in one place. The cart/wishlist store, the order
 * history, the saved billing form and the account form each read and write the
 * same string from more than one file, so a rename has to change one constant
 * rather than every copy of the literal.
 */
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
