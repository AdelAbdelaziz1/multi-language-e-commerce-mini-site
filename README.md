# Exclusive — Next.js E-commerce Storefront

A bilingual (English / Arabic) e-commerce storefront built with the Next.js App Router, TypeScript and Tailwind CSS, using [FakeStoreAPI](https://fakestoreapi.com/) for product data.

- **Live demo:** https://multi-language-e-commerce-mini-site.vercel.app/en
- **Repository:** https://github.com/AdelAbdelaziz1/multi-language-e-commerce-mini-site

---

## Features

- **Home** — hero carousel with CTA, sidebar categories, flash sales with countdown, best selling, explore grid, "just for you".
- **Category** (`/category/[slug]`) — filtered product grid with price sorting.
- **Product** (`/product/[id]`) — gallery, price, description, colour/size pickers, quantity stepper, add to cart, wishlist, related items.
- **Cart** — quantity stepper, remove with undo, coupon codes, free-shipping threshold, totals.
- **Wishlist** — save items, move one or all to the cart.
- **Checkout** — two steps (shipping → review) with validated forms, then card (Stripe or the built-in demo provider), bank transfer or cash on delivery.
- **Orders** (`/orders`) — the orders placed in this browser, with items, total and payment status.
- **Auth** — login against FakeStoreAPI, session in http-only cookies, account dropdown in the header.
- **Quick view** — product modal opened from any card through React context.
- **Search** — header search filters the catalogue by name (EN + AR).
- **i18n** — full English/Arabic with RTL, localized metadata, hreflang and sitemap.
- **A11y** — skip link, focus-visible styles, labelled controls, reduced-motion support, AA contrast.

## Tech stack and why

| Choice | Why |
| --- | --- |
| **Next.js 16 (App Router) + TypeScript** | Server Components keep the product pages server-rendered and SEO friendly; route-level metadata, streaming with Suspense, and server actions for auth and checkout. `strict` TypeScript across the app. |
| **Tailwind CSS v4** | Fastest path to a pixel-accurate Figma implementation, with logical properties (`ps-`/`pe-`/`ms-`/`me-`) so RTL needs no duplicate styles. |
| **next-intl** | Purpose-built for the App Router: locale-aware routing, server-side translations, and `hreflang`/sitemap support without extra glue. |
| **Redux Toolkit** | Cart and wishlist are shared across the header, cards, cart, checkout and the quick-view modal. A single store with typed hooks and a `localStorage` persistence layer keeps that predictable; Zustand was the previous choice and was migrated to RTK for the devtools and the explicit action log. |
| **React Hook Form + Zod** | One schema validates on the client and again on the server, so the rules live in one file (`src/lib/schemas.ts`). |
| **HeroUI v3** | Used for the quick-view modal: focus trap, escape handling, scroll locking and ARIA come free, which is the part that is easy to get wrong by hand. Styled to the brand through `--accent`. |
| **sonner** | Small, accessible toasts (add to cart, wishlist, login/logout) with RTL support. |
| **Stripe over REST** | Card payments use Stripe Checkout. The store only needs two calls (create a session, read it back), so it uses `fetch` with form encoding instead of adding the SDK as a dependency. |

### Structure

```
src/
├─ app/[locale]/        routes (App Router), one layout per locale
│  └─ api/products/[id]/variants/   the store's own variant API
├─ actions/             server actions (auth, checkout)
├─ components/          layout, product, cart, checkout, wishlist, about, contact, seo
├─ context/             React context (quick view)
├─ hooks/               useHydrated, useVariants
├─ i18n/                routing, navigation, request config
├─ lib/                 types, schemas, pricing, localisation, auth session, payments, variants
├─ messages/            en.json / ar.json
├─ server/              variant catalogue (server-only inventory)
├─ services/            HTTP client + product and auth services
└─ store/               Redux Toolkit slices, provider, typed hooks
```

Data flows one way: **components → services → HTTP client**. Nothing calls `fetch` directly from a component except the variant hook, which calls the store's own API route.

## Getting started

```bash
# 1. install
npm install

# 2. optional: environment variables
#    copy .env.example to .env.local and edit
NEXT_PUBLIC_SITE_URL=https://your-domain.com   # canonical, hreflang, sitemap, Stripe return URLs
STRIPE_SECRET_KEY=sk_test_...                  # optional: enables real Stripe Checkout
PAYMENT_SESSION_SECRET=...                     # signs the checkout cookies; set it in production

# 3. run
npm run dev        # http://localhost:3000
npm run build      # production build
npm run start      # serve the production build
```

Requires Node 20+.

### Demo credentials

FakeStoreAPI authenticates a fixed set of users, and **accounts created through the signup form cannot log in** — the API accepts the `POST /users` call but does not authenticate new users. Use:

```
username: mor_2314
password: 83r5^_
```

## Payments

Card payments run through a provider; the button is never a fake success.

| | With `STRIPE_SECRET_KEY` | Without it (default) |
| --- | --- | --- |
| Card | Real Stripe Checkout. The server creates the session, the shopper pays on Stripe, and `/checkout/success` reads the session back and only confirms when `payment_status === 'paid'`. | A hosted demo card page at `/[locale]/checkout/pay` with the same Zod + Luhn validation. Nothing is charged. |
| Bank transfer, cash on delivery | The order is recorded as awaiting payment. | Same. |

- The cart is **re-priced on the server** from the catalogue at checkout (`src/lib/checkout/draft.ts`); the browser only sends product id, variant and quantity, so a tampered price cannot reach the provider.
- The order being paid for is signed into an http-only cookie (HMAC-SHA256), so the browser cannot edit the amount.
- Only the card brand and last four digits are kept. Card numbers are never stored or logged.
- Set `PAYMENT_SESSION_SECRET` in production. Without it the server generates a random per-process key and warns: cookies still cannot be forged, but a payment in progress is lost if the process restarts.

## Orders

There is **no database** in this build. Orders are written once, from the confirmation page, after the payment is settled, and read only after mount so nothing about them runs during render or hydration.

- Stored in `localStorage` under `exclusive:orders:v1`, newest first, capped at 20 orders (a few kilobytes).
- Guarded against quota errors, blocked storage, corrupt JSON and entries written by an older build.
- Trade-off: the history is per browser and disappears with the site data. `/[locale]/orders` says so on the page.

## Variants

FakeStoreAPI returns one image and no colour or size data, so the store owns that layer:

- `GET /api/products/[id]/variants` returns colours (hex + English and Arabic names), sizes and per-variant stock. The product page, the quick view and the checkout all read the same catalogue (`src/server/variants/catalog.ts`), and the checkout re-validates every variant server-side.
- Cart lines are keyed by product **and** variant, so two colours are two lines.
- **The colour changes the photo**: the base photo is desaturated and re-mapped through a three-stop SVG ramp built from the swatch, which keeps the studio's white background white and the product's shading intact. This is a demo technique, not a real product photo.
- The variant model has an optional per-colour `image`. A catalogue that returns real per-colour photos flows through with no change to the components; the tint is only used when that field is null.

## FakeStoreAPI: what this app uses

| Endpoint | Used | Why |
| --- | --- | --- |
| `GET /products` | yes | The whole catalogue once, cached in the server process for 5 minutes; filtering, sorting and search happen locally. |
| `POST /auth/login` | yes | Returns the demo token kept in an http-only cookie. |
| `POST /users` | yes | The signup form. The API accepts it but does not let the new user log in. |
| `GET /products/:id` | no | The list is already in memory; a second request per page would only add latency. |
| `GET /products/category/:category` | no | Same reason: one cached list, filtered locally. |
| `GET /products/categories` | no | The four categories are a fixed list in `src/lib/categories.ts`. |
| `?limit` / `?sort` | no | Sorting is a UI concern here (price sort links), so it is done on the fetched list. |
| `GET /carts`, `GET /carts/user/:id` | no | They are in-memory demo data that resets with the API, so they cannot be the order history. Orders are kept in the browser instead. |
| `GET /users` | no | Nothing in the UI lists users. |

## SEO checklist

- [x] Metadata API: per-page `title` and `description` in both languages
- [x] Canonical URL on every page
- [x] `hreflang` alternates for `en`, `ar` and `x-default`
- [x] Open Graph and Twitter card tags, localized (`og:locale` `en_US` / `ar_EG`)
- [x] `sitemap.xml` with both locales and `xhtml:link` alternates
- [x] `robots.txt` pointing at the sitemap
- [x] Structured data: `Product` (with `offers`), `BreadcrumbList`, `ItemList`, `WebSite` + `SearchAction`, `Organization`
- [x] Semantic headings — one `h1` per page
- [x] Real 404 status codes for unknown routes and products
- [x] Private pages (`cart`, `checkout`, `account`, `login`…) marked `noindex`
- [x] Descriptive `alt` text on every image
- [x] Lighthouse SEO: **100** on desktop and mobile, English and Arabic

### Lighthouse (SEO)

| | Mobile | Desktop |
| --- | --- | --- |
| English | ![EN mobile](docs/lighthouse/en-mobile.png) | ![EN desktop](docs/lighthouse/en-desktop.png) |
| Arabic | ![AR mobile](docs/lighthouse/ar-mobile.png) | ![AR desktop](docs/lighthouse/ar-desktop.png) |

Reports generated with Lighthouse 12 against the production build (`npm run build && npm run start`).

### Performance

Measured on the previous build with the desktop preset against `/en`: **Performance 97, SEO 100, Best Practices 100**. On the mobile preset the same build scored **66** (the hero image sets LCP). The variant API, the payment pages and the localStorage order read added ~2 KiB of client JS, so the numbers should hold; the changes in this build are logic-only.

## Accessibility

- Skip-to-content link as the first tab stop, wired to `<main id="main">`.
- Visible `focus-visible` rings on every interactive element.
- Labelled icon buttons, `aria-pressed` on toggles, `aria-live` for async status.
- Breadcrumb and secondary text at AA contrast (≥ 4.5:1).
- `prefers-reduced-motion` disables the carousel and hover transitions.

## Known limitations

- **Product copy.** FakeStoreAPI is English-only and returns one image per product, so Arabic names and descriptions are overlaid locally by product id (`src/lib/localize.ts`) and there are no gallery thumbnails. When the DummyJSON fallback is serving, ids do not match, so those products stay in English.
- **Variant data is demo data.** Colours, sizes and stock are generated per product id in `src/server/variants/catalog.ts`. Colour changes the photo by tinting it (see above).
- **Orders are per browser.** `localStorage`, capped at 20, no server-side record, no email is actually sent.
- **Payments.** Stripe is real when a key is configured; the default demo provider validates the card and charges nothing. Bank transfer and cash on delivery record the order and settle later, outside the app.
- **Contact and newsletter forms** validate and confirm in the browser only; nothing is sent anywhere.
- **Account page.** Profile and password fields are a local form (saved to `localStorage`); they do not change the FakeStoreAPI user.
- **Placeholder pages.** `/faq`, `/terms`, `/privacy-policy`, `/reviews`, `/cancellations`, `/forgot-password` are single-paragraph placeholders and are marked `noindex`.
- **Demo dates.** The flash-sale end date is three days from build time and the music-banner end date is fixed; both show an "offer ended" line once they pass.
- **Fallback source.** `src/services/http.ts` falls back to DummyJSON when FakeStoreAPI is unreachable or rate-limiting.

## Deployment (Vercel)

1. Push the repository to GitHub.
2. On Vercel: **Add New → Project → Import** the repository (framework is detected as Next.js).
3. Add the environment variables: `NEXT_PUBLIC_SITE_URL` (canonical URLs, hreflang, sitemap and the Stripe return URLs depend on it), optionally `STRIPE_SECRET_KEY`, and `PAYMENT_SESSION_SECRET`.
4. Deploy. Every push to `main` redeploys; pull requests get preview URLs.

---

## نسخة عربية سريعة

متجر إلكتروني بلغتين (إنجليزي/عربي) مبني بـ Next.js App Router وTypeScript وTailwind، وبيانات المنتجات من FakeStoreAPI.

- **التشغيل:** `npm install` ثم `npm run dev`
- **الدخول للتجربة:** `mor_2314` / `83r5^_` (الحسابات الجديدة من صفحة التسجيل لا تعمل مع الـ API)
- **الدفع:** Stripe Checkout عند ضبط `STRIPE_SECRET_KEY`، وبدونه صفحة دفع تجريبية تتحقق من البطاقة دون خصم أي مبلغ. يُحسب المبلغ على الخادم ويُسجَّل في cookie موقّع.
- **الطلبات:** محفوظة في `localStorage` داخل المتصفح (لا توجد قاعدة بيانات)، بحد أقصى 20 طلبًا، وصفحة `/orders` تقرأها بعد تحميل الصفحة.
- **الألوان والمقاسات:** من endpoint خاص بالمشروع `/api/products/[id]/variants`، واختيار اللون يغيّر صورة المنتج بتلوينها لأن الـ API يرجع صورة واحدة لكل منتج.
- **البنية:** الصفحات في `app`، والنداءات في `services`، والحالة في `store` (Redux)، والترجمات في `messages`
- **Lighthouse SEO:** 100 على الديسكتوب والموبايل، بالعربي والإنجليزي
