/**
 * Shared HTTP client for every service.
 * One place for the base URL, timeouts, caching and error shape.
 */

const TIMEOUT_MS = 8000;
const REVALIDATE_SECONDS = 3600;

export const API = {
  base: 'https://fakestoreapi.com',
  /** Second source, used only when the primary is unreachable (it rate-limits / challenges servers). */
  fallback: 'https://dummyjson.com',
} as const;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type JsonOptions = {
  /** Seconds to cache the response; 0 disables caching (auth calls). */
  revalidate?: number;
  method?: 'GET' | 'POST';
  body?: unknown;
  headers?: Record<string, string>;
};

export async function requestJson<T>(url: string, options: JsonOptions = {}): Promise<T> {
  const { revalidate = REVALIDATE_SECONDS, method = 'GET', body, headers } = options;

  const response = await fetch(url, {
    method,
    headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...(revalidate > 0 ? { next: { revalidate } } : { cache: 'no-store' as const }),
  });

  if (!response.ok) {
    throw new ApiError(`Request failed: ${url}`, response.status);
  }

  return (await response.json()) as T;
}

export const getJson = <T>(url: string, revalidate?: number) =>
  requestJson<T>(url, { revalidate });
