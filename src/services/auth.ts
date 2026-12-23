import { API, ApiError, requestJson } from './http';

const headers = { 'User-Agent': 'Mozilla/5.0 (compatible; NextJS)' };

export type LoginResult = { token: string };

export type RegisterInput = {
  name: string;
  contact: string;
  password: string;
  isEmail: boolean;
};

/** Returns the FakeStoreAPI token, or null when the credentials are wrong. */
export async function login(username: string, password: string): Promise<string | null> {
  try {
    const data = await requestJson<{ token?: string }>(`${API.base}/auth/login`, {
      method: 'POST',
      body: { username, password },
      revalidate: 0,
      headers,
    });
    return data.token ?? null;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 400)) return null;
    throw error;
  }
}

export async function register({ name, contact, password, isEmail }: RegisterInput): Promise<void> {
  await requestJson<unknown>(`${API.base}/users`, {
    method: 'POST',
    body: {
      username: name,
      email: isEmail ? contact : undefined,
      phone: isEmail ? undefined : contact,
      password,
    },
    revalidate: 0,
    headers,
  });
}
