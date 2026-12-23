import 'server-only';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import type { OrderDraft, Receipt } from './types';

export const DRAFT_COOKIE = 'exclusive-draft';
export const RECEIPT_COOKIE = 'exclusive-receipt';

const MAX_AGE = 60 * 30; // 30 minutes is enough to finish a payment

let ephemeralSecret: string | null = null;

function secret() {
  const value = process.env.PAYMENT_SESSION_SECRET;
  if (value) return value;
  if (process.env.NODE_ENV === 'production') {
    // The demo key is in the source, so anyone could forge a draft or a paid
    // receipt with it. A per-process key cannot be forged; the cost is that a
    // payment in progress is lost if the server restarts mid-flow.
    if (!ephemeralSecret) {
      ephemeralSecret = randomBytes(32).toString('base64url');
      console.warn(
        '[payments] PAYMENT_SESSION_SECRET is not set; signed a random key for this process. ' +
          'Set it to keep drafts valid across restarts and instances.',
      );
    }
    return ephemeralSecret;
  }
  return 'exclusive-demo-signing-key';
}

function sign(payload: string) {
  return createHmac('sha256', secret()).update(payload).digest('base64url');
}

/** Signs a value so the browser can hold it without being able to change it. */
export function seal<T>(value: T): string {
  const payload = Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function unseal<T>(token: string | undefined): T | null {
  if (!token) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expected = sign(payload);
  if (
    expected.length !== signature.length ||
    !timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  ) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: MAX_AGE,
};

/*
 * A large order does not fit in one cookie (browsers drop anything above ~4KB),
 * so the signed value is split into numbered chunks and joined on read.
 */
const CHUNK = 3500;
const MAX_CHUNKS = 4;

const chunkName = (name: string, i: number) => (i === 0 ? name : `${name}.${i}`);

async function writeSealed(name: string, value: unknown) {
  const store = await cookies();
  const token = seal(value);
  if (token.length > CHUNK * MAX_CHUNKS) throw new Error('Order is too large for cookies');
  for (let i = 0; i < MAX_CHUNKS; i += 1) {
    const part = token.slice(i * CHUNK, (i + 1) * CHUNK);
    if (part) store.set(chunkName(name, i), part, cookieOptions);
    else store.delete(chunkName(name, i));
  }
}

async function readSealed<T>(name: string): Promise<T | null> {
  const store = await cookies();
  let token = '';
  for (let i = 0; i < MAX_CHUNKS; i += 1) token += store.get(chunkName(name, i))?.value ?? '';
  return unseal<T>(token);
}

export async function saveDraft(draft: OrderDraft) {
  await writeSealed(DRAFT_COOKIE, draft);
}

export async function readDraft() {
  return readSealed<OrderDraft>(DRAFT_COOKIE);
}

export async function clearDraft() {
  const store = await cookies();
  for (let i = 0; i < MAX_CHUNKS; i += 1) store.delete(chunkName(DRAFT_COOKIE, i));
}

export async function saveReceipt(receipt: Receipt) {
  await writeSealed(RECEIPT_COOKIE, receipt);
}

export async function readReceipt() {
  return readSealed<Receipt>(RECEIPT_COOKIE);
}

/** Order reference the shopper sees and quotes: EXC-4F7K2Q. */
export function newReference() {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const bytes = randomBytes(6);
  const code = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('');
  return `EXC-${code}`;
}

export function cardBrand(number: string) {
  if (/^4/.test(number)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(number)) return 'Mastercard';
  if (/^3[47]/.test(number)) return 'Amex';
  if (/^6(?:011|5)/.test(number)) return 'Discover';
  return 'Card';
}
