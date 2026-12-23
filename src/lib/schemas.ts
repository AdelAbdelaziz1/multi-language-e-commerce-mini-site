import { z } from 'zod';

/* Messages are translation keys, so each form shows them in the active language. */
const phone = z.string().trim().regex(/^\+?[0-9\s()-]{8,18}$/, 'errPhone');
const email = z.string().trim().pipe(z.email('errEmail'));

export const shippingSchema = z.object({
  firstName: z.string().trim().min(2, 'errFirstName'),
  company: z.string().trim(),
  street: z.string().trim().min(5, 'errStreet'),
  apartment: z.string().trim(),
  city: z.string().trim().min(2, 'errCity'),
  phone,
  email,
});
export type Shipping = z.infer<typeof shippingSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'errName'),
  email,
  phone,
  message: z.string().trim().min(10, 'errMessage'),
});
export type Contact = z.infer<typeof contactSchema>;

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'required'),
  password: z.string().min(1, 'required'),
});

export const signupSchema = z.object({
  name: z.string().trim().min(2, 'name'),
  contact: z.union([z.email(), z.string().regex(/^\+?[0-9\s-]{8,15}$/)], 'invalidContact'),
  password: z.string().min(8, 'minPassword'),
});

/** First message per field, for forms that submit through a server action. */
export function fieldErrors(schema: z.ZodType, data: unknown): Record<string, string> {
  const result = schema.safeParse(data);
  if (result.success) return {};
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) errors[String(issue.path[0])] ??= issue.message;
  return errors;
}

/* ---- Card form (demo payment page) ---------------------------------------- */

/** Luhn check, so the demo form rejects a number that could never be a card. */
export function luhnValid(value: string) {
  let sum = 0;
  let double = false;
  for (let i = value.length - 1; i >= 0; i -= 1) {
    let digit = Number(value[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

const cardNumber = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, ''))
  .pipe(z.string().regex(/^\d{13,19}$/, 'errCardNumber'))
  .refine(luhnValid, 'errCardNumber');

const cardExpiry = z
  .string()
  .trim()
  .regex(/^(0[1-9]|1[0-2])\s?\/\s?\d{2}$/, 'errCardExpiry')
  .refine((value) => {
    const [month, year] = value.replace(/\s/g, '').split('/').map(Number);
    const end = new Date(2000 + year, month, 1);
    return end.getTime() > Date.now();
  }, 'errCardExpired');

export const cardSchema = z.object({
  name: z.string().trim().min(2, 'errCardName'),
  number: cardNumber,
  expiry: cardExpiry,
  cvc: z.string().trim().regex(/^\d{3,4}$/, 'errCardCvc'),
});
export type CardForm = z.input<typeof cardSchema>;

/** Account page. Every field is optional; a new password must be confirmed. */
export const profileSchema = z
  .object({
    firstName: z.string().trim(),
    lastName: z.string().trim(),
    email: z.union([z.literal(''), z.email('invalidEmail')], 'invalidEmail'),
    address: z.string().trim(),
    currentPassword: z.string(),
    newPassword: z.union([z.literal(''), z.string().min(8, 'minPassword')], 'minPassword'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'passwordMismatch',
  });
export type ProfileValues = z.input<typeof profileSchema>;
