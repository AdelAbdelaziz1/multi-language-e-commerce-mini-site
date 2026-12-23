'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Modal } from '@heroui/react';
import { toast } from 'sonner';
import { localDescription, localName } from '@/lib/localize';
import { pickColor, pickSize } from '@/lib/variants';
import { useVariants } from '@/hooks/useVariants';
import { Link } from '@/i18n/navigation';
import { useQuickView } from '@/context/QuickViewProvider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { cartAdded } from '@/store/cartSlice';
import { wishlistToggled } from '@/store/wishlistSlice';
import { Stars } from './Stars';
import { TintedProductImage } from './TintedProductImage';
import { VariantPicker } from './VariantPicker';

export function QuickViewModal() {
  const { product, isOpen, close } = useQuickView();
  const t = useTranslations('product');
  const tCart = useTranslations('cart');
  const tToast = useTranslations('toast');
  const locale = useLocale();
  const dispatch = useAppDispatch();
  const inWishlist = useAppSelector((state) =>
    product ? state.wishlist.items.some((item) => item.id === product.id) : false,
  );

  const { status, catalog, reload } = useVariants(product?.id ?? '');
  const [pickedColorId, setColorId] = useState<string | null>(null);
  const [pickedSizeId, setSizeId] = useState<string | null>(null);

  // A new product starts from its own defaults, not the last product's picks.
  // Adjusting during render (React's own pattern for a changed prop) keeps this
  // out of an effect, so there is no extra commit or lint violation.
  const [seenId, setSeenId] = useState(product?.id);
  if (product?.id !== seenId) {
    setSeenId(product?.id);
    setColorId(null);
    setSizeId(null);
  }

  const colorId = pickedColorId ?? catalog?.defaults.colorId ?? null;
  const sizeId = pickedSizeId ?? catalog?.defaults.sizeId ?? null;

  if (!product) return null;

  const color = pickColor(catalog, colorId);
  const size = pickSize(catalog, sizeId);
  const available = (color?.inStock ?? true) && (size?.inStock ?? true);
  const image = color?.image ?? product.image;
  const tintHex = color?.image ? null : color?.hex ?? null;

  const handleAdd = () => {
    dispatch(
      cartAdded({
        product: {
          id: product.id,
          title: product.name,
          titleAr: product.nameAr,
          price: product.price,
          image,
          colorId: color?.id,
          colorName: color?.name,
          colorNameAr: color?.nameAr,
          colorHex: color?.hex,
          sizeId: size?.id,
          sizeLabel: size?.label,
        },
      }),
    );
    toast.success(tCart('itemAdded'));
    close();
  };

  const handleWishlist = () => {
    if (inWishlist) toast(tToast('wishlistRemoved'));
    else toast.success(tToast('wishlistAdded'));
    dispatch(
      wishlistToggled({
        id: product.id,
        title: product.name,
        titleAr: product.nameAr,
        price: product.price,
        image: product.image,
      }),
    );
  };

  return (
    <Modal.Root isOpen={isOpen} onOpenChange={(open) => !open && close()}>
      <Modal.Backdrop>
        <Modal.Container placement="center">
          <Modal.Dialog className="max-w-3xl">
            <Modal.Header>
              <Modal.Heading className="text-xl font-semibold">
                {localName(product, locale)}
              </Modal.Heading>
              <Modal.CloseTrigger />
            </Modal.Header>

            <Modal.Body>
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="relative aspect-square overflow-hidden rounded bg-[#F5F5F5]">
                  <TintedProductImage
                    src={image}
                    alt={localName(product, locale)}
                    tintHex={tintHex}
                    fill
                    sizes="(max-width: 640px) 90vw, 320px"
                    className="object-contain p-6"
                  />
                </div>

                <div className="flex flex-col gap-4">
                  <Stars rating={product.rating} reviews={product.reviews} />
                  <p className="text-2xl font-medium text-[#DB4444]">
                    <span dir="ltr">${product.price.toFixed(2)}</span>
                  </p>
                  <p className="line-clamp-4 text-sm leading-[21px] text-black/80">
                    {localDescription(product, locale)}
                  </p>

                  <VariantPicker
                    catalog={catalog}
                    status={status}
                    colorId={colorId}
                    sizeId={sizeId}
                    onColor={setColorId}
                    onSize={setSizeId}
                    onRetry={reload}
                    compact
                  />

                  <div className="mt-auto flex flex-wrap gap-3">
                    <Button variant="primary" onPress={handleAdd} isDisabled={!available}>
                      {t('addToCart')}
                    </Button>
                    <Button variant="outline" onPress={handleWishlist}>
                      {inWishlist ? t('removeFromWishlist') : t('addToWishlist')}
                    </Button>
                  </div>

                  <Link
                    href={`/product/${product.id}`}
                    onClick={close}
                    className="text-sm font-medium underline underline-offset-4 hover:text-[#DB4444]"
                  >
                    {t('viewDetails')}
                  </Link>
                </div>
              </div>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}
