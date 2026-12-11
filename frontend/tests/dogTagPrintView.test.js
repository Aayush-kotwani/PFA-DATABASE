import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import DogTagPrintView from '@/views/dogs/DogTagPrintView.vue';
import { i18n, setLocale } from '@/i18n';
import * as dogsApi from '@/api/dogs';

function buildRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/dogs', component: { template: '<div />' } },
      { path: '/dogs/:id', component: { template: '<div />' } },
      { path: '/dogs/:id/tag', component: DogTagPrintView },
    ],
  });
}

async function mountTagView(id = '11') {
  const router = buildRouter();
  await router.push(`/dogs/${id}/tag`);
  await router.isReady();
  return mount(DogTagPrintView, {
    global: { plugins: [router, i18n] },
  });
}

const SAMPLE_DOG = {
  id: 11,
  dog_code: 'ZAL-011',
  guardian_name: 'Private Guardian',
  guardian_phone: '+91-99000-11111',
  capture_address: 'Private Street 9',
  medical_conditions: 'Sensitive condition',
  area: {
    id: 1,
    name: 'Zone Alpha',
    short_code: 'ZAL',
    color_name: 'Teal',
    color_hex: '#0D9488',
  },
};

describe('P8 DogTagPrintView', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    setLocale('en');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches dog & QR blob, renders area banner + dog_code + QR img, and revokes object URL on unmount', async () => {
    const dogSpy = vi.spyOn(dogsApi, 'getDog').mockResolvedValue(SAMPLE_DOG);
    const qrSpy = vi
      .spyOn(dogsApi, 'getDogQrBlob')
      .mockResolvedValue(new Blob(['png'], { type: 'image/png' }));
    const createSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:tag-qr-1');
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const wrapper = await mountTagView('11');
    await flushPromises();

    expect(dogSpy).toHaveBeenCalledWith('11');
    expect(qrSpy).toHaveBeenCalledWith('11');
    expect(createSpy).toHaveBeenCalledTimes(1);

    expect(wrapper.find('[data-testid="tag-dog-code"]').text()).toBe('ZAL-011');
    const banner = wrapper.find('[data-testid="tag-area-banner"]');
    expect(banner.text()).toContain('AREA:');
    expect(banner.text()).toContain('Zone Alpha');
    expect(banner.text()).toContain('ZAL');
    expect(banner.attributes('style')).toContain('#0D9488');
    expect(wrapper.text()).toContain('Print settings');
    expect(wrapper.text()).toContain('85 mm × 54 mm');
    expect(wrapper.text()).toContain('QR actions');

    const img = wrapper.find('[data-testid="tag-qr-img"]');
    expect(img.attributes('src')).toBe('blob:tag-qr-1');
    expect(img.attributes('alt')).toContain('ZAL-011');

    wrapper.unmount();
    expect(revokeSpy).toHaveBeenCalledWith('blob:tag-qr-1');
  });

  it('triggers window.print() on Print Tag and provides {dog_code}_qr.png download link', async () => {
    vi.spyOn(dogsApi, 'getDog').mockResolvedValue(SAMPLE_DOG);
    vi.spyOn(dogsApi, 'getDogQrBlob').mockResolvedValue(new Blob(['png'], { type: 'image/png' }));
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:tag-qr-2');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const printSpy = vi.fn();
    Object.defineProperty(window, 'print', { value: printSpy, configurable: true });

    const wrapper = await mountTagView('11');
    await flushPromises();

    const dl = wrapper.find('[data-testid="download-qr-link"]');
    expect(dl.attributes('href')).toBe('blob:tag-qr-2');
    expect(dl.attributes('download')).toBe('ZAL-011_qr.png');

    await wrapper.find('[data-testid="print-tag-btn"]').trigger('click');
    expect(printSpy).toHaveBeenCalledTimes(1);
  });

  it('never renders guardian PII, medical details, /api/public/, or tel: links on the tag', async () => {
    vi.spyOn(dogsApi, 'getDog').mockResolvedValue(SAMPLE_DOG);
    vi.spyOn(dogsApi, 'getDogQrBlob').mockResolvedValue(new Blob(['png'], { type: 'image/png' }));
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:tag-qr-3');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const wrapper = await mountTagView('11');
    await flushPromises();

    const tagHtml = wrapper.find('[data-testid="printable-dog-tag"]').html();
    expect(tagHtml).not.toContain('Private Guardian');
    expect(tagHtml).not.toContain('+91-99000-11111');
    expect(tagHtml).not.toContain('Private Street 9');
    expect(tagHtml).not.toContain('Sensitive condition');
    expect(tagHtml).not.toContain('/api/public/');
    expect(tagHtml).not.toContain('tel:');
  });

  it('handles 404 not-found and 429/500 ErrorState with Retry', async () => {
    vi.spyOn(dogsApi, 'getDog').mockRejectedValueOnce({ status: 404, message: 'Not found' });
    vi.spyOn(dogsApi, 'getDogQrBlob').mockResolvedValue(new Blob(['png']));

    const nfWrapper = await mountTagView('999');
    await flushPromises();
    expect(nfWrapper.find('[data-testid="tag-not-found"]').exists()).toBe(true);

    vi.restoreAllMocks();
    const dogSpy = vi
      .spyOn(dogsApi, 'getDog')
      .mockRejectedValueOnce({ status: 429, message: 'Rate limited' })
      .mockResolvedValueOnce(SAMPLE_DOG);
    vi.spyOn(dogsApi, 'getDogQrBlob').mockResolvedValue(new Blob(['png'], { type: 'image/png' }));
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:tag-qr-4');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const errWrapper = await mountTagView('11');
    await flushPromises();

    const errBox = errWrapper.find('[data-testid="tag-error"]');
    expect(errBox.exists()).toBe(true);
    expect(errBox.attributes('role')).toBe('alert');

    await errBox.find('button').trigger('click');
    await flushPromises();
    expect(dogSpy).toHaveBeenCalledTimes(2);
    expect(errWrapper.find('[data-testid="tag-dog-code"]').text()).toBe('ZAL-011');
  });
});
