import Image from 'next/image';
import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';

/** Side artwork on large screens; the form column is centred on small ones. */
export function AuthShell({ children }: { children: ReactNode }) {
  const t = useTranslations('auth');

  return (
    <div className="mx-auto flex w-full max-w-[1440px] min-h-[640px] items-stretch py-6 sm:py-10 lg:gap-16 lg:py-[60px] xl:gap-[129px]">
      <div className="relative hidden w-[55%] max-w-[805px] shrink-0 overflow-hidden rounded-e bg-[#CBE4E8] lg:block">
        <Image
          src="/auth/side-image.jpg"
          alt={t('sideImageAlt')}
          fill
          priority
          sizes="(min-width: 1280px) 805px, 55vw"
          className="object-cover object-bottom"
        />
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:justify-start lg:px-0">
        <div className="w-full max-w-[371px]">{children}</div>
      </div>
    </div>
  );
}
