'use client';

import { startTransition, useActionState, useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { signupSchema } from '@/lib/schemas';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { signupAction, type FormState } from '@/actions/auth';
import { SubmitButton } from './SubmitButton';
import { UnderlineInput } from './UnderlineInput';

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6">
    <path
      fill="#4285F4"
      d="M23.490 12.270c0-.790-.070-1.540-.190-2.270H12v4.510h6.470c-.290 1.480-1.140 2.730-2.400 3.580v3h3.860c2.260-2.090 3.560-5.170 3.560-8.820z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.240 0 5.950-1.080 7.930-2.910l-3.860-3c-1.080.720-2.450 1.160-4.070 1.160-3.130 0-5.780-2.110-6.730-4.960H1.290v3.090C3.260 21.300 7.310 24 12 24z"
    />
    <path
      fill="#FBBC04"
      d="M5.270 14.290c-.250-.720-.380-1.490-.380-2.290s.140-1.570.380-2.290V6.620H1.290C.470 8.240 0 10.060 0 12s.470 3.760 1.290 5.380l3.980-3.090z"
    />
    <path
      fill="#EA4335"
      d="M12 4.750c1.770 0 3.350.610 4.600 1.800l3.420-3.420C17.950 1.190 15.240 0 12 0 7.310 0 3.260 2.700 1.290 6.620l3.980 3.090c.950-2.850 3.600-4.960 6.730-4.960z"
    />
  </svg>
);

type SignupValues = z.input<typeof signupSchema>;

export function SignupForm({ locale }: { locale: string }) {
  const t = useTranslations('auth');
  const [state, action] = useActionState<FormState, FormData>(signupAction, {});
  const [googleNote, setGoogleNote] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors: clientErrors },
  } = useForm<SignupValues>({ resolver: zodResolver(signupSchema) });
  const errors: Record<string, string | undefined> = {
    ...state.fieldErrors,
    ...Object.fromEntries(Object.entries(clientErrors).map(([key, value]) => [key, value.message])),
  };

  // The browser validates first; the server action validates again.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void handleSubmit(() => startTransition(() => action(data)))(event);
  };

  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      <div className="flex flex-col gap-4 sm:gap-6">
        <h1 className="font-inter text-3xl font-medium tracking-[0.04em] text-black sm:text-4xl sm:leading-tight">
          {t('signup.title')}
        </h1>
        <p className="text-base text-black">{t('signup.subtitle')}</p>
      </div>

      <form action={action} onSubmit={submit} noValidate className="flex flex-col gap-10">
        <input type="hidden" name="locale" value={locale} />

        {state.error && (
          <p role="alert" className="rounded bg-[#DB4444]/10 px-4 py-3 text-sm text-[#DB4444]">
            {t(`errors.${state.error}`)}
          </p>
        )}

        <div className="flex flex-col gap-8 sm:gap-10">
          <UnderlineInput
            label={t('signup.name')}
            {...register('name')}
            autoComplete="name"
            defaultValue={state.values?.name}
            error={errors.name && t(`errors.${errors.name}`)}
          />
          <UnderlineInput
            label={t('signup.contact')}
            {...register('contact')}
            autoComplete="email"
            defaultValue={state.values?.contact}
            error={errors.contact && t(`errors.${errors.contact}`)}
          />
          <UnderlineInput
            label={t('signup.password')}
            {...register('password')}
            type="password"
            autoComplete="new-password"
            error={errors.password && t(`errors.${errors.password}`)}
          />
        </div>

        <div className="flex flex-col gap-4">
          <SubmitButton>{t('signup.submit')}</SubmitButton>
          <button
            type="button"
            onClick={() => setGoogleNote(true)}
            className="flex h-14 w-full items-center justify-center gap-4 rounded border border-black/40 text-base text-black transition hover:bg-black/5 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444]"
          >
            <GoogleIcon />
            {t('signup.google')}
          </button>
          <p role="status" className="text-center text-sm text-black/60">
            {googleNote ? t('signup.googleUnavailable') : ''}
          </p>
        </div>
      </form>

      <p className="flex flex-wrap items-center justify-center gap-4 text-base text-black/70">
        {t('signup.haveAccount')}
        <Link
          href="/login"
          className="border-b border-black/50 pb-1 font-medium transition hover:border-black hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DB4444]"
        >
          {t('signup.login')}
        </Link>
      </p>
    </div>
  );
}
