import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('notFound');

  return (
    <div className="mx-auto w-full max-w-[1170px] px-4 py-8 sm:px-6 sm:py-12 xl:px-0">
      <nav aria-label={t('breadcrumb')} className="mb-8 text-sm">
        <ol className="flex items-center gap-3">
          <li>
            <Link href="/" className="text-black/60 transition-colors hover:text-[#DB4444]">
              {t('home')}
            </Link>
          </li>
          <li aria-hidden="true" className="text-black/60">
            /
          </li>
          <li aria-current="page" className="font-medium text-black">
            {t('breadcrumb')}
          </li>
        </ol>
      </nav>

      <section
        aria-labelledby="not-found-heading"
        className="flex flex-col items-center justify-center gap-10 py-16 text-center sm:py-24 lg:py-32"
      >
        <h1
          id="not-found-heading"
          className="text-balance text-[56px] font-medium leading-none tracking-[0.03em] text-black sm:text-[80px] lg:text-[110px]"
        >
          {t('heading')}
        </h1>

        <p className="max-w-[425px] text-base leading-6 text-black">{t('body')}</p>

        <Link
          href="/"
          className="inline-flex items-center justify-center rounded bg-[#DB4444] px-12 py-4 text-base font-medium text-white transition hover:bg-[#A82F2F] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
        >
          {t('backHome')}
        </Link>
      </section>
    </div>
  );
}
