import { describe, expect, it } from 'vitest';
import { safeRedirect } from '@/utils/safeRedirect';

describe('safeRedirect', () => {
  it('accepts valid internal relative paths', () => {
    expect(safeRedirect('/dogs/12')).toBe('/dogs/12');
    expect(safeRedirect('/dogs/12?tab=vaccinations')).toBe('/dogs/12?tab=vaccinations');
    expect(safeRedirect('/vaccinations/due')).toBe('/vaccinations/due');
  });

  it('rejects absolute URLs, protocol-relative URLs, and backslashes', () => {
    expect(safeRedirect('https://evil.example.com/dogs/1')).toBe('/');
    expect(safeRedirect('http://evil.example.com')).toBe('/');
    expect(safeRedirect('//evil.example.com/dogs/1')).toBe('/');
    expect(safeRedirect('/\\evil.example.com')).toBe('/');
    expect(safeRedirect('javascript:alert(1)')).toBe('/');
    expect(safeRedirect('dogs/1')).toBe('/');
  });

  it('rejects login loops, control characters, and non-strings', () => {
    expect(safeRedirect('/login')).toBe('/');
    expect(safeRedirect('/login?redirect=/dogs/1')).toBe('/');
    expect(safeRedirect('/dogs/1\nSet-Cookie: a=b')).toBe('/');
    expect(safeRedirect(null)).toBe('/');
    expect(safeRedirect(undefined, '/dogs')).toBe('/dogs');
  });
});
