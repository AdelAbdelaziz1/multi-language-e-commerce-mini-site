import 'server-only';
import { cookies } from 'next/headers';

export const USER_COOKIE = 'user';
export const TOKEN_COOKIE = 'token';

const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export type Session = {
  /** Display name only, never the token. Safe to render. */
  user: string;
  token: string;
};

const baseOptions = {
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: MAX_AGE,
};

/** Reads the current session, or null when the visitor is not signed in. */
export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const user = store.get(USER_COOKIE)?.value;
  const token = store.get(TOKEN_COOKIE)?.value;
  if (!user || !token) return null;
  return { user, token };
}

export async function isLoggedIn(): Promise<boolean> {
  return (await getSession()) !== null;
}

export async function setSession(user: string, token: string): Promise<void> {
  const store = await cookies();
  store.set(USER_COOKIE, user, baseOptions);
  store.set(TOKEN_COOKIE, token, { ...baseOptions, httpOnly: true });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(USER_COOKIE);
  store.delete(TOKEN_COOKIE);
}
