'use client';

import { useId, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';

type Props = {
  /** Hook it to a real endpoint; a rejected promise shows the error state. */
  onSubscribe?: (email: string) => Promise<void>;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SubscribeForm({ onSubscribe }: Props) {
  const t = useTranslations('footer.subscribe');
  const id = useId();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setStatus('error');
      setMessage(t('invalid'));
      return;
    }
    setStatus('loading');
    try {
      await onSubscribe?.(email.trim());
      setStatus('success');
      setMessage(t('success'));
      setEmail('');
    } catch {
      setStatus('error');
      setMessage(t('error'));
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full max-w-[217px]">
      <label htmlFor={id} className="sr-only">
        {t('label')}
      </label>
      <div
        className={
          'flex h-12 items-center rounded border-[1.5px] ps-4 transition-colors focus-within:border-white ' +
          (status === 'error' ? 'border-[#ff6b6b]' : 'border-[#FAFAFA]')
        }
      >
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={t('placeholder')}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== 'loading') setStatus('idle');
          }}
          aria-invalid={status === 'error'}
          aria-describedby={`${id}-msg`}
          className="min-w-0 flex-1 bg-transparent text-base text-[#FAFAFA] placeholder:text-[#FAFAFA]/40 focus:outline-none"
        />
        <button
          type="submit"
          aria-label={t('button')}
          disabled={status === 'loading'}
          className="grid size-12 shrink-0 place-items-center text-[#FAFAFA] transition hover:text-[#00FF66] disabled:opacity-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-6 rtl:-scale-x-100"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />
          </svg>
        </button>
      </div>

      <p
        id={`${id}-msg`}
        role="status"
        aria-live="polite"
        className={
          'mt-2 min-h-5 text-xs ' + (status === 'error' ? 'text-[#ff6b6b]' : 'text-[#00FF66]')
        }
      >
        {status === 'success' || status === 'error' ? message : ''}
      </p>
    </form>
  );
}
