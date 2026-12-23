'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { profileSchema, type ProfileValues } from '@/lib/schemas';
import { useTranslations } from 'next-intl';
import { STORAGE_KEYS } from '@/lib/storage-keys';

export type Profile = { firstName: string; lastName: string; email: string; address: string };

const inputCls =
  'h-[50px] w-full rounded bg-[#F5F5F5] px-4 text-base text-black placeholder:text-black/60 transition focus:outline-none focus:ring-2 focus:ring-[#DB4444]';

export function ProfileForm({
  profile,
  onSaved,
}: {
  profile: Profile;
  onSaved: (profile: Profile) => void;
}) {
  const t = useTranslations('accountPage');
  const [status, setStatus] = useState<'idle' | 'saved'>('idle');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    // Follows the saved profile once it has been read from storage.
    values: { ...profile, currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const message = Object.values(errors)[0]?.message;

  const save = (values: ProfileValues) => {
    const next: Profile = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email,
      address: values.address.trim(),
    };
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(next));
    } catch {
      /* storage may be unavailable; the form still reflects the change */
    }
    onSaved(next);
    setStatus('saved');
    window.setTimeout(() => setStatus('idle'), 3000);
  };

  return (
    <form
      onSubmit={handleSubmit(save)}
      noValidate
      className="w-full rounded bg-white p-6 shadow-[0_1px_13px_rgba(0,0,0,0.05)] sm:p-10"
    >
      <h1 className="mb-6 text-xl font-medium text-[#DB4444]">{t('editProfile')}</h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-x-[50px]">
        <div className="flex flex-col gap-2">
          <label htmlFor="firstName" className="text-base text-black">
            {t('firstName')}
          </label>
          <input id="firstName" {...register('firstName')} autoComplete="given-name" className={inputCls} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="lastName" className="text-base text-black">
            {t('lastName')}
          </label>
          <input id="lastName" {...register('lastName')} autoComplete="family-name" className={inputCls} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-x-[50px]">
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-base text-black">
            {t('email')}
          </label>
          <input id="email" {...register('email')} type="email" dir="ltr" autoComplete="email" className={inputCls} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="address" className="text-base text-black">
            {t('address')}
          </label>
          <input id="address" {...register('address')} autoComplete="street-address" className={inputCls} />
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-4">
        <h2 className="text-base text-black">{t('passwordChanges')}</h2>
        <div className="flex flex-col gap-2">
          <label htmlFor="currentPassword" className="text-base text-black">
            {t('currentPassword')}
          </label>
          <input id="currentPassword" {...register('currentPassword')} type="password" autoComplete="current-password" placeholder={t('currentPassword')} className={inputCls} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="newPassword" className="text-base text-black">
            {t('newPassword')}
          </label>
          <input id="newPassword" {...register('newPassword')} type="password" autoComplete="new-password" placeholder={t('newPassword')} className={inputCls} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="confirmPassword" className="text-base text-black">
            {t('confirmPassword')}
          </label>
          <input id="confirmPassword" {...register('confirmPassword')} type="password" autoComplete="new-password" placeholder={t('confirmPassword')} className={inputCls} />
        </div>
      </div>

      {message && (
        <p role="alert" className="mt-4 text-sm text-[#DB4444]">
          {t(message)}
        </p>
      )}

      <div className="mt-8 flex flex-col-reverse items-stretch gap-4 sm:flex-row sm:items-center sm:justify-end sm:gap-8">
        <button type="button" onClick={() => { reset(); setStatus('idle'); }} className="px-4 py-3 text-base text-black transition hover:opacity-70">
          {t('cancel')}
        </button>
        <button
          type="submit"
          className="rounded bg-[#DB4444] px-12 py-4 text-base font-medium text-white transition hover:bg-[#A82F2F] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
        >
          {t('save')}
        </button>
      </div>

      <div role="status" aria-live="polite" className="mt-3 min-h-5 text-end text-sm text-[#0a8f3c]">
        {status === 'saved' ? t('saved') : ''}
      </div>
    </form>
  );
}
