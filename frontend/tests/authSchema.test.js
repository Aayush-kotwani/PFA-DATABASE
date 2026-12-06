import { describe, expect, it } from 'vitest';
import { changePasswordSchema, createLoginSchema } from '@/forms/authSchema';

const t = (k) => k;

describe('authSchema', () => {
  const schema = createLoginSchema(t);

  it('accepts valid email and password and trims email', () => {
    const parsed = schema.parse({ email: '  staff@ngo.org  ', password: 'some-password' });
    expect(parsed.email).toBe('staff@ngo.org');
    expect(parsed.password).toBe('some-password');
  });

  it('rejects invalid email or empty password', () => {
    const badEmail = schema.safeParse({ email: 'not-an-email', password: 'abc' });
    expect(badEmail.success).toBe(false);

    const emptyPass = schema.safeParse({ email: 'staff@ngo.org', password: '' });
    expect(emptyPass.success).toBe(false);
  });
});

describe('changePasswordSchema', () => {
  it('accepts valid 8-128 char matching passwords and rejects short, overlong, or mismatched passwords', () => {
    const valid = changePasswordSchema.safeParse({
      current_password: 'old-password',
      new_password: 'new-strong-password',
      confirm_password: 'new-strong-password',
    });
    expect(valid.success).toBe(true);

    const tooShort = changePasswordSchema.safeParse({
      current_password: 'old-password',
      new_password: 'short',
      confirm_password: 'short',
    });
    expect(tooShort.success).toBe(false);

    const tooLong = changePasswordSchema.safeParse({
      current_password: 'old-password',
      new_password: 'x'.repeat(129),
      confirm_password: 'x'.repeat(129),
    });
    expect(tooLong.success).toBe(false);

    const mismatch = changePasswordSchema.safeParse({
      current_password: 'old-password',
      new_password: 'new-strong-password',
      confirm_password: 'different-password',
    });
    expect(mismatch.success).toBe(false);
    expect(mismatch.error.issues[0].path).toContain('confirm_password');
  });
});
