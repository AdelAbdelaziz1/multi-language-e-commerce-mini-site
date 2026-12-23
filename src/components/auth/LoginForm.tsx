'use client';

import { startTransition, useActionState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { loginSchema } from '@/lib/schemas';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { loginAction, type FormState } from '@/actions/auth';
import { SubmitButton } from './SubmitButton';
import { UnderlineInput } from './UnderlineInput';

type LoginValues = z.input<typeof loginSchema>;

type Props = { locale: string; next?: string; justRegistered?: boolean };

export function LoginForm({ locale, next = '/', justRegistered }: Props) {
  const t = useTranslations('auth');
  const [state, action] = useActionState<FormState, FormData>(loginAction, {});
  const {
    register,
    handleSubmit,
    formState: { errors: clientErrors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });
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
    <form action={action} onSubmit={submit} noValidate className="flex flex-col gap-10 sm:gap-12">
      <div className="flex flex-col gap-4 sm:gap-6">
        <h1 className="font-inter text-3xl font-medium tracking-[0.04em] text-black sm:text-4xl sm:leading-tight">
          {t('login.title')}
        </h1>
        <p className="text-base text-black">{t('login.subtitle')}</p>
        <p className="text-sm text-black/60">
          {t('login.demo')} <code dir="ltr">mor_2314 / 83r5^_</code>
        </p>
      </div>

      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="next" value={next} />

      {justRegistered && !state.error && (
        <p role="status" className="rounded bg-[#00FF66]/15 px-4 py-3 text-sm text-black">
          {t('login.registered')}
        </p>
      )}
      {state.error && (
        <p role="alert" className="rounded bg-[#DB4444]/10 px-4 py-3 text-sm text-[#DB4444]">
          {t(`errors.${state.error}`)}
        </p>
      )}

      <div className="flex flex-col gap-8 sm:gap-10">
        <UnderlineInput
          label={t('login.identifier')}
          {...register('username')}
          autoComplete="username"
          defaultValue={state.values?.username}
          error={errors.username && t(`errors.${errors.username}`)}
        />
        <UnderlineInput
          label={t('login.password')}
          {...register('password')}
          type="password"
          autoComplete="current-password"
          error={errors.password && t(`errors.${errors.password}`)}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <SubmitButton className="w-full sm:w-auto">{t('login.submit')}</SubmitButton>
        <Link
          href="/forgot-password"
          className="text-base text-[#DB4444] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DB4444]"
        >
          {t('login.forgot')}
        </Link>
      </div>

      <p className="text-center text-base text-black/70">
        {t('login.newHere')}{' '}
        <Link href="/signup" className="font-medium underline underline-offset-4">
          {t('login.create')}
        </Link>
      </p>
    </form>
  );
}
