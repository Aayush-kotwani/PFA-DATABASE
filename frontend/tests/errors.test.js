import { describe, expect, it } from 'vitest';
import { AppApiError, normalizeApiError, parseRetryAfter } from '@/utils/errors';

describe('errors utility', () => {
  it('parses Retry-After header safely', () => {
    expect(parseRetryAfter({ 'retry-after': '42' })).toBe(42);
    expect(parseRetryAfter({ 'Retry-After': '15' })).toBe(15);
    expect(parseRetryAfter({ 'retry-after': 'invalid' })).toBeNull();
    expect(parseRetryAfter(undefined)).toBeNull();
  });

  it('normalizes network failures', () => {
    const err = normalizeApiError({ message: 'Network Error' });
    expect(err).toBeInstanceOf(AppApiError);
    expect(err.status).toBe(0);
    expect(err.code).toBe('NETWORK_ERROR');
  });

  it('normalizes backend {error:{code,message}} shape and 429 Retry-After', () => {
    const err401 = normalizeApiError({
      response: {
        status: 401,
        data: { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } },
      },
    });
    expect(err401.status).toBe(401);
    expect(err401.code).toBe('INVALID_CREDENTIALS');
    expect(err401.message).toBe('Invalid email or password');

    const err429 = normalizeApiError({
      response: {
        status: 429,
        headers: { 'retry-after': '30' },
        data: { error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Slow down' } },
      },
    });
    expect(err429.status).toBe(429);
    expect(err429.retryAfter).toBe(30);
  });
});
