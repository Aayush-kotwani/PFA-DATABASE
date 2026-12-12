import { z } from 'zod';
import { USER_ROLES } from '@/utils/constants';

/**
 * Zod schemas mirroring backend/app/schemas/user.py:
 * UserCreateInSchema, UserUpdateInSchema, and UserResetPasswordInSchema.
 */
const personNameSchema = z
  .string()
  .trim()
  .min(1, 'Name is required')
  .max(100, 'Max 100 characters')
  .refine((v) => !/\d/.test(v), 'Name cannot contain numbers');

export const userCreateSchema = z.object({
  name: personNameSchema,
  email: z.string().trim().email('Enter a valid email').max(120, 'Max 120 characters'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters'),
  role: z.enum(USER_ROLES),
  is_active: z.boolean(),
});

export const userUpdateSchema = z.object({
  name: personNameSchema,
  role: z.enum(USER_ROLES),
  is_active: z.boolean(),
});

export const userResetPasswordSchema = z.object({
  new_password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters'),
});

function formatZodResult(parsed) {
  if (parsed.success) {
    return { valid: true, data: parsed.data, errors: {} };
  }
  const errors = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] || 'form');
    if (!errors[key]) errors[key] = issue.message;
  }
  return { valid: false, data: null, errors };
}

export function validateUserCreate(input) {
  return formatZodResult(userCreateSchema.safeParse(input));
}

export function validateUserUpdate(input) {
  return formatZodResult(userUpdateSchema.safeParse(input));
}

export function validateResetPassword(input) {
  return formatZodResult(userResetPasswordSchema.safeParse(input));
}
