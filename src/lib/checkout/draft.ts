import 'server-only';
import { shippingSchema, type Shipping } from '@/lib/schemas';
import { computeTotals, DEMO_COUPONS, type Coupon } from '@/lib/pricing';
import { getProduct } from '@/services/products';
import { getVariantCatalog } from '@/server/variants/catalog';
import { pickColor, pickSize } from '@/lib/variants';
import { newReference } from '@/lib/payments/receipt';
import type { OrderDraft, OrderLine, PaymentMethod } from '@/lib/payments/types';
import { routing } from '@/i18n/routing';

export type CheckoutLineInput = {
  productId: string;
  qty: number;
  colorId?: string | null;
  sizeId?: string | null;
};

export type CheckoutInput = {
  locale: string;
  method: PaymentMethod;
  shipping: Shipping;
  couponCode: string | null;
  lines: CheckoutLineInput[];
};

export type BuildResult =
  | { ok: true; draft: OrderDraft }
  | { ok: false; fieldErrors?: Record<string, string>; message?: string };

const MAX_LINES = 20;
const MAX_QTY = 99;

/**
 * The server's own view of the cart.
 *
 * Prices, titles and variants are resolved here from the catalogue, never taken
 * from the browser: the client only says which product, which variant and how
 * many. Anything stale or invented in the payload is replaced or rejected.
 */
export async function buildDraft(input: CheckoutInput): Promise<BuildResult> {
  const shipping = shippingSchema.safeParse(input.shipping);
  if (!shipping.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of shipping.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, fieldErrors };
  }

  const requested = Array.isArray(input.lines) ? input.lines : [];
  if (requested.length === 0) return { ok: false, message: 'errEmptyCart' };
  if (requested.length > MAX_LINES) return { ok: false, message: 'errCartTooLarge' };

  const lines: OrderLine[] = [];
  for (const item of requested) {
    const productId = String(item.productId ?? '');
    const qty = Math.trunc(Number(item.qty));
    if (!productId || !Number.isFinite(qty) || qty < 1) return { ok: false, message: 'errUnavailable' };
    if (qty > MAX_QTY) return { ok: false, message: 'errQuantity' };

    const product = await getProduct(productId);
    if (!product) return { ok: false, message: 'errUnavailable' };

    const catalog = await getVariantCatalog(productId);
    const color = pickColor(catalog, item.colorId);
    const size = pickSize(catalog, item.sizeId);
    if ((color && !color.inStock) || (size && !size.inStock)) {
      return { ok: false, message: 'errOutOfStock' };
    }

    lines.push({
      productId: product.id,
      title: product.name,
      titleAr: product.nameAr,
      price: product.price,
      qty,
      colorId: color?.id,
      colorName: color?.name,
      colorNameAr: color?.nameAr,
      sizeId: size?.id,
      sizeLabel: size?.label,
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const code = input.couponCode?.trim().toUpperCase() ?? '';
  const percent = code ? DEMO_COUPONS[code] : undefined;
  const coupon: Coupon | null = percent ? { code, percent } : null;
  const totals = computeTotals(subtotal, coupon);

  const locale = routing.locales.includes(input.locale as (typeof routing.locales)[number])
    ? input.locale
    : routing.defaultLocale;

  return {
    ok: true,
    draft: {
      reference: newReference(),
      createdAt: new Date().toISOString(),
      locale,
      method: input.method,
      email: shipping.data.email,
      customerName: shipping.data.firstName,
      city: shipping.data.city,
      shipping: shipping.data,
      lines,
      coupon,
      totals,
    },
  };
}
