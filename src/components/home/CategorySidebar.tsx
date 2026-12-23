import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { SIDEBAR_LINKS } from '@/lib/categories';

export function CategorySidebar() {
  const t = useTranslations('categories');
  const tHero = useTranslations('hero');

  return (
    <nav
      aria-label={tHero('categoriesLabel')}
      className="lg:w-[217px] lg:shrink-0 lg:border-e lg:border-black/20 lg:pe-4 lg:pt-10"
    >
      <ul
        className="
          -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]
          [&::-webkit-scrollbar]:hidden
          lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0 lg:pb-0
        "
      >
        {SIDEBAR_LINKS.map((link) => (
          <li key={link.slug} className="shrink-0 snap-start">
            <Link
              href={`/category/${link.slug}`}
              className="
                flex items-center justify-between gap-3 rounded-full border border-black/15
                px-4 py-2 text-base text-black whitespace-nowrap transition-colors
                hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-[#DB4444]
                lg:rounded-md lg:border-0 lg:px-2 lg:py-2.5
              "
            >
              {t(link.labelKey)}
              {link.hasChevron && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="hidden h-4 w-4 shrink-0 rtl:rotate-180 lg:block"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m9 6 6 6-6 6" />
                </svg>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
