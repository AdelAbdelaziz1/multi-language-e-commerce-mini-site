'use client';

import { useFormStatus } from 'react-dom';
import { useTranslations } from 'next-intl';

export function SubmitButton({
  children,
  className = 'w-full',
}: {
  children: string;
  className?: string;
}) {
  const t = useTranslations('auth.fields');
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={
        'flex h-14 items-center justify-center gap-2 rounded bg-[#DB4444] px-12 text-base font-medium text-[#FAFAFA] transition ' +
        'hover:bg-[#A82F2F] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 ' +
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB4444] ' +
        className
      }
    >
      {pending && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
        />
      )}
      {pending ? t('pending') : children}
    </button>
  );
}
