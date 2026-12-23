import { staticMetadata } from '@/lib/seo';
import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { JsonLd } from '@/components/seo/JsonLd';
import { organizationSchema, websiteSchema } from '@/lib/structured-data';
import { HeroSection } from '@/components/home/HeroSection';
import { FlashSales } from '@/components/home/FlashSales';
import { FlashSalesSkeleton } from '@/components/home/FlashSalesSkeleton';
import { Categories } from '@/components/home/Categories';
import { BestSelling } from '@/components/home/BestSelling';
import { BestSellingSkeleton } from '@/components/home/BestSellingSkeleton';
import { MusicBanner } from '@/components/home/MusicBanner';
import { ExploreProducts } from '@/components/home/ExploreProducts';
import { ExploreProductsSkeleton } from '@/components/home/ExploreProductsSkeleton';
import { NewArrival } from '@/components/home/NewArrival';
import { Services } from '@/components/home/Services';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return staticMetadata(locale, 'home');
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Home locale={locale} />;
}

function Home({ locale }: { locale: string }) {
  return (
    <>
      <JsonLd data={websiteSchema(locale)} />
      <JsonLd data={organizationSchema()} />
      <div className="w-full pt-6">
        <HeroSection />
      </div>

      <Suspense fallback={<FlashSalesSkeleton />}>
        <FlashSales />
      </Suspense>

      <Categories />

      <Suspense fallback={<BestSellingSkeleton />}>
        <BestSelling />
      </Suspense>

      <MusicBanner />

      <Suspense fallback={<ExploreProductsSkeleton />}>
        <ExploreProducts />
      </Suspense>

      <NewArrival />

      <Services />
    </>
  );
}
