import { useTranslations } from 'next-intl';
import { CategorySidebar } from './CategorySidebar';
import { HeroCarousel } from './HeroCarousel';

export function HeroSection() {
  const t = useTranslations('home');

  return (
    <div className="mx-auto flex w-full max-w-[1170px] flex-col gap-4 px-4 lg:flex-row lg:gap-11 lg:px-0">
      <h1 className="sr-only">{t('title')}</h1>
      <CategorySidebar />
      <div className="min-w-0 flex-1 lg:pt-10">
        <HeroCarousel />
      </div>
    </div>
  );
}
