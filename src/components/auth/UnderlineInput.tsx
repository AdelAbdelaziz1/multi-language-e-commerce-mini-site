'use client';

import { useId, useState, type InputHTMLAttributes } from 'react';
import { useTranslations } from 'next-intl';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'tel';
  autoComplete?: string;
  defaultValue?: string;
  error?: string;
};

/** Underlined input from the design, with a hidden label and the error tied to aria. */
export function UnderlineInput({
  label,
  name,
  type = 'text',
  autoComplete,
  defaultValue,
  error,
  ...inputProps
}: Props) {
  const t = useTranslations('auth.fields');
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="w-full">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="relative">
        <input
          {...inputProps}
          id={id}
          name={name}
          type={isPassword && show ? 'text' : type}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          placeholder={label}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          className={
            'h-8 w-full border-0 border-b bg-transparent pb-2 text-base text-black placeholder:text-black/60 ' +
            'transition-colors focus:outline-none focus:ring-0 ' +
            (isPassword ? 'pe-10 ' : '') +
            (error ? 'border-[#DB4444]' : 'border-black/50 focus:border-[#DB4444]')
          }
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? t('hidePassword') : t('showPassword')}
            aria-pressed={show}
            className="absolute end-0 bottom-1 grid size-8 place-items-center text-black/60 hover:text-black focus-visible:outline-2 focus-visible:outline-[#DB4444]"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12s3.800-7 10-7 10 7 10 7-3.800 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
              {show && <path d="M3 3l18 18" />}
            </svg>
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-err`} className="mt-2 text-sm text-[#DB4444]">
          {error}
        </p>
      )}
    </div>
  );
}
