import { describe, expect, it } from 'vitest';
import en from '@/i18n/en.json';
import hi from '@/i18n/hi.json';

function collectLeafKeys(obj, prefix = '') {
  const entries = [];
  for (const [key, val] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      entries.push(...collectLeafKeys(val, path));
    } else {
      entries.push([path, val]);
    }
  }
  return entries;
}

describe('P16 i18n EN/HI Parity', () => {
  it('has 100% key parity and non-empty translations between en.json and hi.json', () => {
    const enEntries = collectLeafKeys(en);
    const hiEntries = collectLeafKeys(hi);

    const enMap = new Map(enEntries);
    const hiMap = new Map(hiEntries);

    expect([...enMap.keys()].sort()).toEqual([...hiMap.keys()].sort());

    for (const [key, val] of enEntries) {
      expect(typeof val, `EN key ${key} must be a string`).toBe('string');
      expect(val.trim().length, `EN key ${key} must be non-empty`).toBeGreaterThan(0);
    }

    for (const [key, val] of hiEntries) {
      expect(typeof val, `HI key ${key} must be a string`).toBe('string');
      expect(val.trim().length, `HI key ${key} must be non-empty`).toBeGreaterThan(0);
    }
  });
});
