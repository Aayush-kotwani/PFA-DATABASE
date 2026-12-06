import { z } from 'zod';

/**
 * Create localized Zod login schema matching backend LoginInSchema.
 * @param {(key: string) => string} t
 */
export function createLoginSchema(t) {
  return z.object({
    email: z
      .string({ required_error: t('auth.emailRequired') })
      .trim()
      .min(1, t('auth.emailRequired'))
      .max(255)
      .email(t('auth.emailInvalid')),
    password: z
      .string({ required_error: t('auth.passwordRequired') })
      .min(1, t('auth.passwordRequired'))
      .max(128),
  });
}

/**
 * Create localized Zod change-password schema matching backend ChangePasswordInSchema.
 * Validates confirm_password client-side only; caller omits confirm_password from POST body.
 * @param {(key: string) => string} t
 */
export function createChangePasswordSchema(t = (k) => k) {
  return z
    .object({
      current_password: z
        .string({ required_error: t('profile.currentPasswordRequired') })
        .min(1, t('profile.currentPasswordRequired')),
      new_password: z
        .string({ required_error: t('profile.newPasswordMin') })
        .min(8, t('profile.newPasswordMin'))
        .max(128, t('profile.newPasswordMax')),
      confirm_password: z
        .string({ required_error: t('profile.confirmPasswordRequired') })
        .min(1, t('profile.confirmPasswordRequired')),
    })
    .superRefine((data, ctx) => {
      if (data.new_password !== data.confirm_password) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['confirm_password'],
          message: t('profile.passwordMismatch'),
        });
      }
    });
}

export const changePasswordSchema = createChangePasswordSchema();
