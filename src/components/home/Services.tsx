import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';

const icon = (children: ReactNode, mirror = false) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={`size-8 text-[#FAFAFA] sm:size-10 ${mirror ? 'rtl:-scale-x-100' : ''}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

/* The truck faces the reading direction, so it mirrors in Arabic; the other two are symmetric. */
const SERVICES = [
  {
    key: 'delivery',
    icon: icon(
      <>
        <path d="M2 8.500h3M1 11.500h4M3 14.500h2" />
        <path d="M6 6h8v10H6zM14 9.500h3.500L21 13v3h-7" />
        <circle cx="9" cy="17.500" r="1.700" fill="#000" />
        <circle cx="17" cy="17.500" r="1.700" fill="#000" />
      </>,
      true,
    ),
  },
  {
    key: 'support',
    icon: icon(
      <>
        <path d="M5 13v-2a7 7 0 0 1 14 0v2" />
        <rect x="4" y="12.500" width="3.500" height="5.500" rx="1.700" />
        <rect x="16.500" y="12.500" width="3.500" height="5.500" rx="1.700" />
        <path d="M18.200 18c0 2-2.800 3-6.200 3" />
      </>,
    ),
  },
  {
    key: 'guarantee',
    icon: icon(
      <>
        <path d="M12 2.800 19 5.800v5.500c0 4.600-3 8.300-7 9.900-4-1.600-7-5.300-7-9.900V5.800z" />
        <path d="m9 12 2.200 2.200L15.500 10" />
      </>,
    ),
  },
] as const;

export function Services() {
  const t = useTranslations('services');

  return (
    <section
      aria-label={t('aria')}
      className="mx-auto w-full max-w-[943px] px-4 py-16 sm:px-6 lg:py-[70px] xl:px-0"
    >
      <ul className="grid grid-cols-1 gap-12 sm:grid-cols-3 sm:gap-8 lg:gap-[88px]">
        {SERVICES.map((service) => (
          <li
            key={service.key}
            className="flex flex-col items-center gap-4 text-center sm:gap-6"
          >
            <span
              aria-hidden="true"
              className="grid size-[72px] place-items-center rounded-full bg-[#2F2E30]/30 sm:size-20"
            >
              <span className="grid size-[75%] place-items-center rounded-full bg-black sm:size-[52.5px]">
                {service.icon}
              </span>
            </span>

            <div className="flex flex-col gap-2">
              <h3 className="text-balance text-lg font-semibold uppercase leading-7 text-black sm:text-xl">
                {t(`items.${service.key}.title`)}
              </h3>
              <p className="text-balance text-sm text-black">{t(`items.${service.key}.text`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
