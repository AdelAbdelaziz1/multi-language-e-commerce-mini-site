import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'ar'],
  defaultLocale: 'en',
  localePrefix: 'always',
  // Keep the language choice for a year, not just the browser session.
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
  // hreflang comes from the Metadata API, with one x-default everywhere.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
