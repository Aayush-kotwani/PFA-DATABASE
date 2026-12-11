import { describe, expect, it } from 'vitest';
import { pwaOptions } from '../pwa.config.js';

describe('P16 PWA Workbox & Manifest Configuration', () => {
  it('excludes /api/ and /media/ from Workbox navigateFallback and defines zero /api/ runtimeCaching', () => {
    expect(pwaOptions.manifest.theme_color).toBe('#124E3F');
    expect(pwaOptions.manifest.background_color).toBe('#F8FAFC');
    expect(pwaOptions.manifest.display).toBe('standalone');
    expect(pwaOptions.manifest.icons.length).toBeGreaterThanOrEqual(2);

    const denylist = pwaOptions.workbox.navigateFallbackDenylist;
    expect(denylist.some((re) => re.test('/api/dogs'))).toBe(true);
    expect(denylist.some((re) => re.test('/media/dog.webp'))).toBe(true);
    expect(denylist.some((re) => re.test('/dogs'))).toBe(false);

    expect(pwaOptions.workbox.runtimeCaching).toBeUndefined();
  });
});
