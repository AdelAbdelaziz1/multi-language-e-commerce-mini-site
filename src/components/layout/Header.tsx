'use client';

import { useEffect, useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { useAppSelector } from '@/store/hooks';
import { selectCartCount } from '@/store/cartSlice';
import { selectWishlistCount } from '@/store/wishlistSlice';
import { useHydrated } from '@/hooks/useHydrated';
import { LocaleSwitcher } from './LocaleSwitcher';
import { AccountMenu } from './AccountMenu';

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black';
const iconButton = `relative rounded-full p-1.5 text-black transition-colors hover:bg-black/5 ${focusRing}`;

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </svg>
);

const HeartIcon = () => (
  <svg width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
    <path d="M11 7C7.7 7 5 9.6 5 12.9c0 6.3 7.2 10.9 11 14.2 3.8-3.3 11-7.9 11-14.2C27 9.6 24.3 7 21 7c-2 0-3.8 1-5 2.6C14.8 8 13 7 11 7Z" />
  </svg>
);

const CartIcon = () => (
  <svg width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11.5" cy="27" r="1.7" />
    <circle cx="24.5" cy="27" r="1.7" />
    <path d="M3 5h3.5l3 14.5h15.5l2.5-10.5H8" />
  </svg>
);

function TopBar() {
  const t = useTranslations('promo');
  const tNav = useTranslations('nav');

  return (
    <div className="bg-black text-[#FAFAFA]">
      <div className="mx-auto flex min-h-9 max-w-[1170px] items-center justify-center px-3 py-1.5 text-[11px] sm:text-xs lg:justify-between">
        <div className="hidden w-[90px] lg:block" aria-hidden="true" />
        <p className="text-center leading-4">
          {t('text')}{' '}
          <Link href="/" className="ms-1 whitespace-nowrap font-semibold underline underline-offset-2 hover:opacity-80">
            {tNav('shopNow')}
          </Link>
        </p>
        <div className="hidden w-[90px] justify-end lg:flex">
          <LocaleSwitcher tone="dark" />
        </div>
      </div>
    </div>
  );
}

function SearchBox({ className = '' }: { className?: string }) {
  const t = useTranslations('common');
  const id = useId();
  const router = useRouter();

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const q = String(new FormData(event.currentTarget).get('q') ?? '').trim();
        router.push(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
      }}
      className={`flex h-9 items-center gap-2 rounded bg-[#F5F5F5] ps-3 pe-2 transition-shadow focus-within:ring-1 focus-within:ring-black/30 ${className}`}
    >
      <label htmlFor={id} className="sr-only">
        {t('search')}
      </label>
      <input
        id={id}
        type="search"
        name="q"
        autoComplete="off"
        placeholder={t('searchPlaceholder')}
        className="w-full min-w-0 bg-transparent text-xs text-black placeholder:text-black/60 focus:outline-none"
      />
      <button type="submit" aria-label={t('search')} className={`shrink-0 rounded text-black ${focusRing}`}>
        <SearchIcon />
      </button>
    </form>
  );
}

export function Header() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const hydrated = useHydrated();
  const cartCount = useAppSelector(selectCartCount);
  const wishlistCount = useAppSelector(selectWishlistCount);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Close the mobile menu after navigating (adjusted during render, not in an effect).
  const [seenPath, setSeenPath] = useState(pathname);
  if (pathname !== seenPath) {
    setSeenPath(pathname);
    setOpen(false);
  }

  const links = [
    { label: t('home'), href: '/' as const },
    { label: t('contact'), href: '/contact' as const },
    { label: t('about'), href: '/about' as const },
    { label: t('signUp'), href: '/signup' as const },
  ];

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const badge = (count: number) =>
    hydrated && count > 0 ? (
      <span className="absolute -end-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#DB4444] px-1 text-[10px] font-bold leading-none text-white">
        {count > 99 ? '99+' : count}
      </span>
    ) : null;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-black/15 bg-white text-black">
      <TopBar />

      <div className="mx-auto flex max-w-[1170px] items-center justify-between gap-4 px-3 py-3 lg:py-5 xl:px-0">
        <Link
          href="/"
          dir="ltr"
          className={`shrink-0 rounded text-xl font-bold leading-6 tracking-[0.02em] ${focusRing}`}
        >
          Exclusive
        </Link>

        <nav aria-label={t('menu')} className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {links.map((link) => {
              const active = isActive(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`border-b pb-0.5 text-sm leading-6 transition-colors ${focusRing} ${
                      active ? 'border-black/50' : 'border-transparent hover:border-black/50'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          <SearchBox className="hidden w-[220px] md:flex" />

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/wishlist" aria-label={t('wishlist')} className={`${iconButton} text-[#DB4444]!`}>
              <HeartIcon />
              {badge(wishlistCount)}
            </Link>
            <Link href="/cart" aria-label={t('cart')} className={iconButton}>
              <CartIcon />
              {badge(cartCount)}
            </Link>
            <AccountMenu />
            <button
              type="button"
              className={`${iconButton} lg:hidden`}
              aria-label={t('menu')}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <svg width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                {open ? <path d="M8 8l16 16M24 8 8 24" /> : <path d="M6 10h20M6 16h20M6 22h20" />}
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`grid transition-[grid-template-rows] duration-300 ease-out lg:hidden ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden" inert={!open}>
          <div className="border-t border-black/10 px-3 pb-5 pt-3">
            <SearchBox className="w-full md:hidden" />
            <ul className="mt-3 flex flex-col">
              {links.map((link) => {
                const active = isActive(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`block rounded px-2 py-2.5 text-sm leading-6 transition-colors hover:bg-black/5 ${
                        active ? 'bg-black/5 font-semibold' : ''
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 border-t border-black/10 pt-3">
              <LocaleSwitcher />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
