'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { AccountSidebar } from './AccountSidebar';
import { ProfileForm, type Profile } from './ProfileForm';
import { useHydrated } from '@/hooks/useHydrated';
import { STORAGE_KEYS } from '@/lib/storage-keys';

const STORE_KEY = STORAGE_KEYS.profile;

const EMPTY: Profile = { firstName: '', lastName: '', email: '', address: '' };

function readProfile(): Profile {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Profile>) } : EMPTY;
  } catch {
    return EMPTY; // a broken saved value is not worth failing the page for
  }
}

export function AccountPage() {
  const t = useTranslations('accountPage');
  const hydrated = useHydrated();
  const stored = useMemo(() => (hydrated ? readProfile() : EMPTY), [hydrated]);
  const [edited, setProfile] = useState<Profile | null>(null);
  const profile = edited ?? stored;

  return (
    <div className="mx-auto w-full max-w-[1170px] px-4 pb-16 pt-6 sm:px-6 lg:pb-[140px] xl:px-0">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label={t('breadcrumb')} className="text-sm">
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
        <p className="text-sm text-black">
          {profile.firstName ? (
            <>
              {t('welcome')} <span className="text-[#DB4444]">{profile.firstName}</span>
            </>
          ) : (
            t('welcome')
          )}
        </p>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row lg:gap-[80px]">
        <AccountSidebar />
        <ProfileForm profile={profile} onSaved={setProfile} />
      </div>
    </div>
  );
}
