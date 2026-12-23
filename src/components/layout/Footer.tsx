import Image from 'next/image';
import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { SubscribeForm } from '@/components/layout/SubscribeForm';

const ACCOUNT_LINKS = [
  { key: 'account.myAccount', href: '/account' },
  { key: 'account.login', href: '/login' },
  { key: 'account.cart', href: '/cart' },
  { key: 'account.wishlist', href: '/wishlist' },
  { key: 'account.shop', href: '/products' },
] as const;

const QUICK_LINKS = [
  { key: 'quickLinks.privacy', href: '/privacy-policy' },
  { key: 'quickLinks.terms', href: '/terms' },
  { key: 'quickLinks.faq', href: '/faq' },
  { key: 'quickLinks.about', href: '/about' },
  { key: 'quickLinks.contact', href: '/contact' },
] as const;

const si = (children: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className="size-6"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

const SOCIALS = [
  {
    label: 'Facebook',
    href: 'https://facebook.com',
    icon: si(<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />),
  },
  {
    label: 'Twitter',
    href: 'https://twitter.com',
    icon: si(
      <path d="M23 3a10.900 10.900 0 0 1-3.140 1.530 4.480 4.480 0 0 0-7.860 3v1A10.660 10.660 0 0 1 3 4s-4 9 5 13a11.640 11.640 0 0 1-7 2c9 5 20 0 20-11.500a4.500 4.500 0 0 0-.08-.83A7.720 7.720 0 0 0 23 3z" />,
    ),
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com',
    icon: si(
      <>
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <path d="M16 11.370A4 4 0 1 1 12.630 8 4 4 0 0 1 16 11.370z" />
        <path d="M17.500 6.500h.01" />
      </>,
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com',
    icon: si(
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>,
    ),
  },
];

const linkCls =
  'text-base text-[#FAFAFA] transition-opacity hover:underline hover:underline-offset-4 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';

const headingCls = 'text-xl font-medium leading-7 text-[#FAFAFA]';

function LinkColumn({
  title,
  links,
}: {
  title: string;
  links: { key: string; href: string }[];
}) {
  const t = useTranslations('footer');

  return (
    <nav aria-label={title} className="flex flex-col gap-4 sm:gap-6">
      <h2 className={headingCls}>{title}</h2>
      <ul className="flex flex-col gap-4">
        {links.map((link) => (
          <li key={link.key}>
            <Link href={link.href} className={linkCls}>
              {t(`${link.key}`)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  const t = useTranslations('footer');

  return (
    <footer className="bg-black text-[#FAFAFA]">
      <div className="mx-auto w-full max-w-[1170px] px-4 pb-10 pt-14 sm:px-6 lg:pt-20 xl:px-0">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-[1.25fr_1fr_.75fr_.75fr_1.1fr] lg:gap-x-8 xl:gap-x-[56px]">
          {/* Brand + subscribe */}
          <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
            <div className="flex flex-col gap-4 sm:gap-6">
              <Link
                href="/"
                className="w-fit font-inter text-2xl font-bold tracking-[0.03em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Exclusive
              </Link>
              <h2 className={headingCls}>{t('subscribe.title')}</h2>
              <p className="text-base">{t('subscribe.text')}</p>
            </div>
            <SubscribeForm />
          </div>

          {/* Support */}
          <div className="flex flex-col gap-4 sm:gap-6">
            <h2 className={headingCls}>{t('support.title')}</h2>
            <address dir="ltr" className="flex max-w-[190px] flex-col gap-4 text-base not-italic rtl:text-right">
              <p>{t('support.address')}</p>
              <a href="mailto:exclusive@gmail.com" className={`${linkCls} text-sm sm:text-base`}>
                exclusive@gmail.com
              </a>
              <a href="tel:+88015888889999" className={`${linkCls} whitespace-nowrap`}>
                +88015-88888-9999
              </a>
            </address>
          </div>

          <LinkColumn title={t('account.title')} links={[...ACCOUNT_LINKS]} />
          <LinkColumn title={t('quickLinks.title')} links={[...QUICK_LINKS]} />

          {/* Download app */}
          <div className="col-span-2 flex flex-col gap-6 md:col-span-1">
            <div className="flex flex-col gap-4 sm:gap-6">
              <h2 className={headingCls}>{t('download.title')}</h2>
              <div className="flex flex-col gap-2">
                <p className="text-xs font-medium text-[#FAFAFA]/70">{t('download.note')}</p>
                <div className="flex items-center gap-2">
                  <Image
                    src="/footer/qrcode.png"
                    alt={t('download.qrAlt')}
                    width={80}
                    height={80}
                    className="size-20 shrink-0 rounded-sm bg-white"
                  />
                  <div className="flex flex-col gap-1">
                    <a
                      href="https://play.google.com"
                      aria-label={t('download.googlePlay')}
                      className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <Image
                        src="/footer/google-play.png"
                        alt=""
                        width={134}
                        height={40}
                        className="h-10 w-auto"
                      />
                    </a>
                    <a
                      href="https://apps.apple.com"
                      aria-label={t('download.appStore')}
                      className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <Image
                        src="/footer/app-store.png"
                        alt=""
                        width={120}
                        height={40}
                        className="h-10 w-auto"
                      />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <ul className="flex gap-6">
              {SOCIALS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="grid size-8 place-items-center text-[#FAFAFA] transition hover:scale-110 hover:text-[#00FF66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {social.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/20">
        <p className="flex items-center justify-center gap-2 px-4 py-4 text-center text-sm text-white/60 sm:text-base">
          <span aria-hidden="true">©</span>
          {t('copyright', { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
