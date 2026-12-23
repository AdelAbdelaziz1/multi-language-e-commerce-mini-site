'use server';

import { redirect } from 'next/navigation';
import { login, register } from '@/services/auth';
import { clearSession, setSession } from '@/lib/auth/session';
import { fieldErrors, loginSchema, signupSchema } from '@/lib/schemas';

const routes = { home: '/', login: '/login', signup: '/signup' } as const;

/** Error keys are translated in the form, so the action stays locale-free. */
export type FormState = {
  error?: 'invalidCredentials' | 'server' | 'unknown';
  fieldErrors?: Partial<Record<'name' | 'username' | 'contact' | 'password', string>>;
  values?: Record<string, string>;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function logoutAction() {
  await clearSession();
}

/** Blocks open redirects: only internal paths are accepted. */
function safeNext(value: FormDataEntryValue | null) {
  const v = typeof value === 'string' ? value : '';
  return /^\/(?![\/\\])/.test(v) ? v : routes.home;
}

/** Prefixes a route with the locale the form was rendered in. */
function withLocale(locale: FormDataEntryValue | null, path: string) {
  const l = locale === 'ar' ? 'ar' : 'en';
  return `/${l}${path}`;
}

export async function loginAction(_: FormState, formData: FormData): Promise<FormState> {
  const username = String(formData.get('username') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const values = { username };

  const invalid = fieldErrors(loginSchema, { username, password });
  if (Object.keys(invalid).length) return { fieldErrors: invalid as FormState['fieldErrors'], values };

  let token: string | null;
  try {
    token = await login(username, password);
  } catch (error) {
    console.error('[login] failed:', error);
    return { error: 'server', values };
  }

  if (token === null) return { error: 'invalidCredentials', values };
  if (!token) return { error: 'unknown', values };

  await setSession(username, token);

  // Must stay outside the try/catch: redirect throws by design.
  const target = withLocale(formData.get('locale'), safeNext(formData.get('next')));
  redirect(`${target}${target.includes('?') ? '&' : '?'}toast=login`);
}

export async function signupAction(_: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get('name') ?? '').trim();
  const contact = String(formData.get('contact') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const values = { name, contact };

  const invalid = fieldErrors(signupSchema, { name, contact, password });
  if (Object.keys(invalid).length) return { fieldErrors: invalid as FormState['fieldErrors'], values };

  try {
    await register({ name, contact, password, isEmail: EMAIL_RE.test(contact) });
  } catch (error) {
    console.error('[signup] failed:', error);
    return { error: 'server', values };
  }

  redirect(`${withLocale(formData.get('locale'), routes.login)}?registered=1`);
}
