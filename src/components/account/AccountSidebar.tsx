'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

type Item = { key: string; href: string };
type Group = { titleKey?: string; items: Item[] };

const GROUPS: Group[] = [
  {
    titleKey: 'groupManage',
    items: [
      { key: 'myProfile', href: '/account' },
      { key: 'addressBook', href: '/account' },
      { key: 'paymentOptions', href: '/account' },
    ],
  },
  {
    titleKey: 'groupOrders',
    items: [
      { key: 'myReturns', href: '/account' },
      { key: 'myCancellations', href: '/account' },
    ],
  },
  {
    items: [{ key: 'myWishList', href: '/wishlist' }],
  },
];

export function AccountSidebar() {
  const t = useTranslations('accountPage');
  const pathname = usePathname();

  return (
    <aside aria-label={t('navLabel')} className="w-full shrink-0 lg:w-[240px]">
      <nav className="lg:hidden">
        <label htmlFor="account-nav" className="sr-only">
          {t('navLabel')}
        </label>
        <select
          id="account-nav"
          defaultValue="/account"
          onChange={(event) => {
            window.location.href = event.target.value;
          }}
          className="w-full rounded border border-black/20 bg-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#DB4444]"
        >
          {GROUPS.flatMap((group) => group.items).map((item) => (
            <option key={item.key} value={item.href}>
              {t(item.key)}
            </option>
          ))}
        </select>
      </nav>

      <nav className="hidden flex-col gap-6 lg:flex">
        {GROUPS.map((group, index) => (
          <div key={index} className="flex flex-col gap-2">
            {group.titleKey && <h2 className="text-base font-medium text-black">{t(group.titleKey)}</h2>}
            <ul className="flex flex-col gap-2 ps-4">
              {group.items.map((item) => {
                // Only My Profile has a page of its own today; the rest share this one.
                const active =
                  item.href === '/wishlist' ? pathname === '/wishlist' : item.key === 'myProfile' && pathname === '/account';
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`text-base transition-colors ${
                        active ? 'font-medium text-[#DB4444]' : 'text-black/60 hover:text-black'
                      }`}
                    >
                      {t(item.key)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
