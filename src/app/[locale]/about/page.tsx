import { staticMetadata } from '@/lib/seo';
import { setRequestLocale } from 'next-intl/server';
import { AboutBreadcrumb } from '@/components/about/AboutBreadcrumb';
import { OurStorySection } from '@/components/about/OurStorySection';
import { StatsSection } from '@/components/about/StatsSection';
import { TeamSection } from '@/components/about/TeamSection';
import { Services } from '@/components/home/Services';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return staticMetadata(locale, 'about');
}

export default async function AboutRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="mx-auto w-full max-w-[1170px] px-4 py-8 sm:px-6 sm:py-12 xl:px-0">
      <AboutBreadcrumb />
      <OurStorySection />
      <StatsSection />
      <TeamSection locale={locale} />
      <Services />
    </div>
  );
}
