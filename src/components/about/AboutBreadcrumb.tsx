import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export async function AboutBreadcrumb() {
  const t = await getTranslations('aboutPage');

  return (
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
  );
}
