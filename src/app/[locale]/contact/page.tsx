import { staticMetadata } from '@/lib/seo';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ContactBreadcrumb } from '@/components/contact/ContactBreadcrumb';
import { ContactInfo } from '@/components/contact/ContactInfo';
import { ContactForm } from '@/components/contact/ContactForm';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return staticMetadata(locale, 'contact');
}

export default async function ContactRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');

  return (
    <div className="mx-auto w-full max-w-[1170px] px-4 py-8 sm:px-6 sm:py-12 xl:px-0">
      <h1 className="sr-only">{t('title')}</h1>
      <ContactBreadcrumb />

      <div className="flex flex-col gap-6 lg:flex-row lg:gap-[30px]">
        <ContactInfo />
        <ContactForm />
      </div>
    </div>
  );
}
