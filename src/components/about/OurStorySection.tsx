import Image from 'next/image';
import { getTranslations } from 'next-intl/server';

export async function OurStorySection() {
  const t = await getTranslations('aboutPage');

  return (
    <section aria-labelledby="our-story-heading" className="flex flex-col items-center gap-8 lg:flex-row lg:items-stretch lg:gap-0">
      <div className="flex w-full flex-col gap-6 lg:w-1/2 lg:gap-10 lg:py-16 lg:pe-12">
        <h1
          id="our-story-heading"
          className="text-3xl font-semibold leading-tight tracking-[0.06em] text-black sm:text-4xl lg:text-[54px] lg:leading-[64px]"
        >
          {t('heading')}
        </h1>

        <div className="flex flex-col gap-6 text-base leading-[26px] text-black">
          <p>{t('p1')}</p>
          <p>{t('p2')}</p>
        </div>
      </div>

      <div className="w-full lg:w-1/2">
        <div className="relative h-[300px] w-full overflow-hidden rounded bg-[#EB7EA8] sm:h-[400px] lg:h-[609px]">
          <Image
            src="/images/our-story.jpg"
            alt={t('imageAlt')}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center"
          />
        </div>
      </div>
    </section>
  );
}
