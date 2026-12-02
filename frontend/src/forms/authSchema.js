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
