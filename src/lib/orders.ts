import type { PaymentMethod } from '@/lib/payments/types';
import { STORAGE_KEYS } from '@/lib/storage-keys';

/** Order history in localStorage. */

export type StoredOrderItem = {
  productId: string;
  title: string;
  qty: number;
  price: number;
  /** "Black / M" when a variant was picked. */
  variant?: string;
};

export type StoredOrder = {
  id: string;
  createdAt: string;
  status: 'paid' | 'awaiting_payment';
  method: PaymentMethod;
  provider: 'stripe' | 'demo' | 'manual';
  card?: { brand: string; last4: string };
  total: number;
  currency: string;
  items: StoredOrderItem[];
};

const KEY = STORAGE_KEYS.orders;
const LIMIT = 20;

const METHODS: PaymentMethod[] = ['card', 'bank', 'cod'];

/** Drops stored entries that would break a render. */
function isOrder(value: unknown): value is StoredOrder {
  if (!value || typeof value !== 'object') return false;
  const order = value as Partial<StoredOrder>;
  return (
    typeof order.id === 'string' &&
    typeof order.total === 'number' &&
    Number.isFinite(order.total) &&
    Array.isArray(order.items) &&
    order.items.every((item) => item && typeof item === 'object') &&
    METHODS.includes(order.method as PaymentMethod) &&
    (order.status === 'paid' || order.status === 'awaiting_payment') &&
    typeof order.createdAt === 'string' &&
    !Number.isNaN(Date.parse(order.createdAt))
  );
}

export function readOrders(): StoredOrder[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isOrder) : [];
  } catch {
    return [];
  }
}

export function saveOrder(order: StoredOrder): void {
  if (typeof window === 'undefined') return;
  try {
    const others = readOrders().filter((entry) => entry.id !== order.id);
    window.localStorage.setItem(KEY, JSON.stringify([order, ...others].slice(0, LIMIT)));
  } catch {
  }
}

export function clearOrders(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
  }
}
