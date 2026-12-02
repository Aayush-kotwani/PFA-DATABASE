import { describe, expect, it } from 'vitest';
import { createLoginSchema } from '@/forms/authSchema';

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
