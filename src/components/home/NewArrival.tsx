import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

/**
 * Editorial tiles: the copy, the artwork and the layout are chosen by hand, so
 * they live here rather than behind the products API. Only the destination is
 * a real route.
 */
const TILES = [
  {
    id: 'ps5',
    href: '/category/electronics',
    image: '/images/new-arrival/ps5.png',
    wrapper: 'h-[420px] sm:col-span-2 sm:h-[520px] lg:row-span-2 lg:h-auto',
    bg: 'bg-black',
    imageBox:
      'mask-edge-bottom inset-x-[4%] top-[5%] h-[54%] sm:inset-x-[10%] sm:h-[66%] lg:inset-x-0 lg:top-auto lg:bottom-0 lg:h-[95%]',
    imageFit: 'object-contain object-top lg:object-bottom',
    glow: false,
    flip: false,
    /* Mirrored in RTL so the dark console, not the white one, sits under the copy. */
    flipRtl: true,
    textBox: 'p-6 sm:p-8',
  },
  {
    id: 'women',
    href: '/category/womens-clothing',
    image: '/images/new-arrival/women.jpg',
    wrapper: 'h-[300px] sm:col-span-2 sm:h-[284px] lg:col-span-2',
    bg: 'bg-[#0D0D0D]',
    imageBox: 'end-0 top-0 h-full w-[62%] sm:w-[76%]',
    imageFit: 'object-cover',
    glow: false,
    flip: true,
    flipRtl: false,
    textBox: 'p-6',
  },
  {
    id: 'speakers',
    href: '/category/electronics',
    image: '/images/new-arrival/speakers.png',
    wrapper: 'h-[300px] sm:h-[284px]',
    bg: 'bg-black',
    /* Figma frame 687: 270x284 tile, art 201x203 centred, copy 191 wide at x=24. */
    imageBox:
      'left-1/2 top-[6%] h-[56%] w-[70%] -translate-x-1/2 sm:top-1/2 sm:h-[71.5%] sm:w-[74.4%] sm:-translate-y-1/2',
    imageFit: 'object-contain',
    copy: 'w-[86%]',
    glow: true,
    flip: false,
    flipRtl: false,
    textBox: 'p-6',
  },
  {
    id: 'perfume',
    href: '/products',
    image: '/images/new-arrival/perfume.png',
    wrapper: 'h-[300px] sm:h-[284px]',
    bg: 'bg-black',
    imageBox:
      'left-1/2 top-[6%] h-[56%] w-[70%] -translate-x-1/2 sm:top-1/2 sm:h-[71.5%] sm:w-[74.4%] sm:-translate-y-1/2',
    imageFit: 'object-contain',
    copy: 'w-[86%]',
    glow: true,
    flip: false,
    flipRtl: false,
    textBox: 'p-6',
  },
] as const;

export function NewArrival() {
  const t = useTranslations('newArrival');

  return (
    <section
      aria-labelledby="new-arrival-title"
      className="mx-auto w-full max-w-[1170px] px-4 py-12 sm:px-6 xl:px-0"
    >
      <div className="flex items-center gap-4">
        <span aria-hidden className="h-10 w-5 rounded bg-[#DB4444]" />
        <p className="text-base font-semibold text-[#DB4444]">{t('eyebrow')}</p>
      </div>

      <h2
        id="new-arrival-title"
        className="mt-6 text-2xl font-semibold tracking-[0.04em] sm:text-4xl"
      >
        {t('title')}
      </h2>

      <div className="mt-10 grid grid-cols-1 gap-x-[30px] gap-y-6 sm:mt-[60px] sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[284px_284px] lg:gap-y-8">
        {TILES.map((tile) => (
          <article
            key={tile.id}
            className={`group relative isolate overflow-hidden rounded ${tile.bg} ${tile.wrapper}`}
          >
            {tile.glow && (
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[238px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D9D9D9]/90 blur-[150px]"
              />
            )}

            <div className={`absolute ${tile.imageBox}`}>
              <Image
                src={tile.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 570px, (min-width: 640px) 50vw, 100vw"
                className={`${tile.imageFit} ${
                  tile.flip ? '-scale-x-100 object-center rtl:scale-x-100' : ''
                } ${tile.flipRtl ? 'rtl:-scale-x-100' : ''}`}
              />
            </div>

            {/* Keeps the copy readable over the artwork. */}
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
            />

            <div className={`absolute inset-x-0 bottom-0 flex flex-col items-start gap-2 ${tile.textBox}`}>
              <div className={`flex flex-col gap-2 ${"copy" in tile ? tile.copy : "max-w-[255px]"}`}>
                <h3 className="font-display text-xl font-semibold leading-none tracking-[0.03em] text-[#FAFAFA] sm:text-2xl sm:leading-none">
                  {t(`tiles.${tile.id}.title`)}
                </h3>
                <p className="text-sm leading-[21px] text-[#FAFAFA]">{t(`tiles.${tile.id}.text`)}</p>
              </div>

              {/* The link covers the whole card, so the artwork is clickable too. */}
              <Link
                href={tile.href}
                className="text-base font-medium text-white underline decoration-white/50 underline-offset-4 transition-colors after:absolute after:inset-0 after:content-[''] hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
              >
                {t('cta')}
                <span className="sr-only"> — {t(`tiles.${tile.id}.title`)}</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
