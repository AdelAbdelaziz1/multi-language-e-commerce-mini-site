'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { logoutAction } from '@/actions/auth';

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function PersonIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.6 20c0-3.6 3.3-6 7.4-6s7.4 2.4 7.4 6" />
    </svg>
  );
}

function BoxIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <path d="M3.5 7.5h17v11a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z" />
      <path d="M3.5 7.5 6 3.5h12l2.5 4" />
      <path d="M9.8 12h4.4" />
    </svg>
  );
}

function CancelIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="m9.2 9.2 5.6 5.6m0-5.6-5.6 5.6" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <path d="m12 3.6 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.9l6-.8z" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <path d="M14.5 4.5H18a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-3.5" />
      <path d="M4.5 12h9m0 0-3.2-3.2M13.5 12l-3.2 3.2" />
    </svg>
  );
}

const links = [
  { key: 'manage', href: '/account', Icon: PersonIcon },
  { key: 'orders', href: '/orders', Icon: BoxIcon },
  { key: 'cancellations', href: '/cancellations', Icon: CancelIcon },
  { key: 'reviews', href: '/reviews', Icon: StarIcon },
  { key: 'wishlist', href: '/wishlist', Icon: PersonIcon },
  { key: 'cart', href: '/cart', Icon: BoxIcon },
] as const;

const itemCls =
  'flex h-14 w-full items-center gap-4 rounded px-2 text-base leading-6 transition-colors hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none';

function readUser() {
  const match = document.cookie.match(/(?:^|; )user=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

const noSubscribe = () => () => {};

export function AccountMenu() {
  const t = useTranslations('account');
  const tToast = useTranslations('toast');
  const [open, setOpen] = useState(false);
  usePathname(); // re-render after a login redirect so the cookie is re-read
  const user = useSyncExternalStore(noSubscribe, readUser, () => null);
  const router = useRouter();

  const logout = async () => {
    setOpen(false);
    await logoutAction();
    toast.success(tToast('logout'));
    router.refresh();
  };
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-label={t('menuLabel')}
        onClick={() => setOpen((v) => !v)}
        className="grid h-8 w-8 place-items-center rounded-full bg-[#DB4444] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DB4444] focus-visible:ring-offset-2 sm:h-[46px] sm:w-[46px]"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" {...stroke} strokeWidth={1.7}>
          <circle cx="12" cy="8.4" r="3.5" />
          <path d="M5.2 19.4c0-3.2 3-5.4 6.8-5.4s6.8 2.2 6.8 5.4" />
        </svg>
      </button>

      <div
        hidden={!open}
        className="absolute end-0 top-[calc(100%+16px)] z-50 w-[290px] rounded-[4px] p-3 text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)] sm:w-[330px]"
        style={{
          background: 'linear-gradient(180deg, #969296 0%, #4a484a 45%, #000000 100%)',
        }}
      >
        {user && (
          <p className="border-b border-white/20 px-2 pb-3 text-sm">
            {t('signedInAs')} <bdi className="font-semibold">{user}</bdi>
          </p>
        )}
        <ul>
          {links.map(({ key, href, Icon }) => (
            <li key={key}>
              <Link href={href} onClick={() => setOpen(false)} className={itemCls}>
                <Icon />
                <span>{t(key)}</span>
              </Link>
            </li>
          ))}
          <li>
            {user ? (
              <button type="button" onClick={logout} className={itemCls}>
                <LogoutIcon />
                <span>{t('logout')}</span>
              </button>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)} className={itemCls}>
                <PersonIcon />
                <span>{t('login')}</span>
              </Link>
            )}
          </li>
        </ul>
      </div>
    </div>
  );
}
