'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactSchema, type Contact } from '@/lib/schemas';
import { useTranslations } from 'next-intl';

const EMPTY: Contact = { name: '', email: '', phone: '', message: '' };

const fieldCls =
  'w-full rounded bg-[#F5F5F5] px-4 text-base text-black placeholder:text-black/60 transition focus:outline-none focus:ring-2 focus:ring-[#DB4444]/60';

export function ContactForm() {
  const t = useTranslations('contact');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Contact>({ resolver: zodResolver(contactSchema), defaultValues: EMPTY });
  const [sent, setSent] = useState(false);
  const status = isSubmitting ? 'sending' : sent ? 'sent' : 'idle';

  // No backend yet: the form reports success locally and clears itself.
  const submit = handleSubmit(async () => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    reset(EMPTY);
    setSent(true);
    setTimeout(() => setSent(false), 4000);
  });

  const input = (
    key: 'name' | 'email' | 'phone',
    type: string,
    autoComplete: string,
  ) => {
    const id = `contact-${key}`;
    const error = errors[key]?.message;
    return (
      <div className="flex w-full flex-col gap-2">
        <label htmlFor={id} className="sr-only">
          {t(`${key}Placeholder`)}
        </label>
        <input
          id={id}
          type={type}
          dir={key === 'name' ? undefined : 'ltr'}
          autoComplete={autoComplete}
          placeholder={t(`${key}Placeholder`)}
          {...register(key)}
          required
          aria-required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          className={`${fieldCls} h-[50px] ${error ? 'ring-2 ring-[#DB4444]/60' : ''}`}
        />
        {error && (
          <p id={`${id}-err`} className="text-sm text-[#DB4444]">
            {t(error)}
          </p>
        )}
      </div>
    );
  };

  const messageError = errors.message?.message;

  return (
    <form
      onSubmit={submit}
      noValidate
      className="w-full rounded bg-white p-6 shadow-[0_1px_13px_rgba(0,0,0,0.05)] sm:p-8"
    >
      <div className="flex flex-col gap-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {input('name', 'text', 'name')}
          {input('email', 'email', 'email')}
          {input('phone', 'tel', 'tel')}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="contact-message" className="sr-only">
            {t('messagePlaceholder')}
          </label>
          <textarea
            id="contact-message"
            rows={8}
            placeholder={t('messagePlaceholder')}
            {...register('message')}
            aria-invalid={Boolean(messageError)}
            aria-describedby={messageError ? 'contact-message-err' : undefined}
            className={`${fieldCls} min-h-[207px] resize-y py-3 ${messageError ? 'ring-2 ring-[#DB4444]/60' : ''}`}
          />
          {messageError && (
            <p id="contact-message-err" className="text-sm text-[#DB4444]">
              {t(messageError)}
            </p>
          )}
        </div>

        <div className="flex flex-col items-end gap-3 sm:flex-row sm:justify-end">
          <p aria-live="polite" className="text-sm text-black/70 sm:me-auto">
            {status === 'sent' ? t('sent') : ''}
          </p>
          <button
            type="submit"
            disabled={status === 'sending'}
            className="w-full rounded bg-[#DB4444] px-12 py-4 text-base font-medium text-white transition hover:bg-[#A82F2F] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] sm:w-auto"
          >
            {status === 'sending' ? t('sending') : status === 'sent' ? t('sentButton') : t('submit')}
          </button>
        </div>
      </div>
    </form>
  );
}
