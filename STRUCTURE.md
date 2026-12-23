# هيكل المشروع

ده الشكل الفعلي للمشروع بعد ما خلص، مش خطة.

## المسارات (app)

```
src/app/
├─ [locale]/                     كل صفحة تحت اللغة: /en و /ar
│  ├─ layout.tsx                 html lang/dir + Header + Footer + الستور
│  ├─ page.tsx                   الرئيسية
│  ├─ (auth)/login, (auth)/signup
│  ├─ products/                  كل المنتجات + البحث + الترتيب
│  ├─ category/[slug]/           قسم واحد + الترتيب
│  ├─ product/[id]/              صفحة المنتج + JSON-LD
│  ├─ cart/, wishlist/, account/
│  ├─ checkout/                  الخطوتين
│  │  ├─ pay/                    صفحة الدفع التجريبية (بدون Stripe)
│  │  └─ success/                التأكيد (بتقرا Stripe أو الإيصال)
│  ├─ orders/                    الطلبات المحفوظة في المتصفح
│  ├─ about/, contact/
│  ├─ faq/, terms/, privacy-policy/, reviews/, cancellations/, forgot-password/   صفحات مؤقتة noindex
│  ├─ [...rest]/                 أي مسار مش معروف → 404 باللغة الصح
│  ├─ error.tsx, not-found.tsx
│  └─ api/products/[id]/variants/route.ts   الـ API بتاع الألوان والمقاسات
├─ globals.css
├─ robots.ts, sitemap.ts
└─ favicon.ico
```

## الفولدرات

| الفولدر | فيه إيه |
| --- | --- |
| `src/app` | الروتينج والتجميع بس. الصفحة بتتقرا كقائمة كومبوننتس. |
| `src/components` | العرض: `layout`, `product`, `cart`, `checkout`, `wishlist`, `about`, `contact`, `orders`, `account`, `auth`, `home`, `info`, `seo` |
| `src/actions` | Server actions: `auth.ts` (تسجيل الدخول والخروج)، `checkout.ts` (بدء الدفع وتأكيد الدفع التجريبي) |
| `src/lib` | المنطق المشترك: `schemas` (Zod)، `pricing`، `localize`، `variants`، `variant-tint`، `orders`، `storage-keys`، `payments/*`، `auth/session`، `seo`، `site`، `structured-data` |
| `src/server` | كود سيرفر بس: `variants/catalog.ts` كاتالوج الألوان والمقاسات |
| `src/services` | النداءات الخارجية: `http` (عميل واحد للـ API)، `products`، `auth` |
| `src/store` | Redux Toolkit: `cartSlice`، `wishlistSlice`، `StoreProvider` (بيقرا ويكتب localStorage بعد التحميل) |
| `src/hooks` | `useHydrated`، `useVariants` |
| `src/i18n` | `routing`، `navigation`، `request` |
| `src/messages` | `en.json` و `ar.json` (نفس المفاتيح بالظبط في الملفين) |
| `src/context` | `QuickViewProvider` |

## قواعد

- `app/` للروتينج بس، والمنطق في `lib` و `server` و `services`، والعرض في `components`.
- أي نداء لـ FakeStoreAPI بيعدي على `src/services/http.ts` — مفيش `fetch` في كومبوننت.
- الأسعار بتتحسب على السيرفر في `src/lib/checkout/draft.ts` قبل أي دفع؛ المتصفح بيبعت المنتج واللون والمقاس والكمية بس.
- الألوان والمقاسات مصدرها واحد: `src/server/variants/catalog.ts`، بيقرا منه الـ API وصفحة المنتج والـ checkout.
- مفاتيح `localStorage` كلها في `src/lib/storage-keys.ts`.
