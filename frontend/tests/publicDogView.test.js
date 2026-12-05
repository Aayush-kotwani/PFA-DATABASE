import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import PublicDogView from '@/views/public/PublicDogView.vue';
import { registerRouterGuards } from '@/router/guards';
import { i18n, setLocale } from '@/i18n';
import * as publicDogsApi from '@/api/publicDogs';

function buildRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/login', name: 'login', component: { template: '<div>Login</div>' }, meta: { requiresAuth: false } },
      { path: '/d/:token', name: 'public-dog', component: PublicDogView, meta: { requiresAuth: false } },
    ],
  });
  registerRouterGuards(router);
  return router;
}

async function mountPublicDog(token = 'tok-abc') {
  const router = buildRouter();
  await router.push(`/d/${token}`);
  await router.isReady();
  const wrapper = mount(PublicDogView, {
    global: { plugins: [router, i18n] },
  });
  return { wrapper, router };
}

const SAMPLE_PUBLIC_DOG = {
  dog_code: 'ZAL-011',
  status: 'released',
  area_name: 'Zone Alpha',
  area_color_name: 'Teal',
  area_color_hex: '#0D9488',
  primary_photo_url: 'https://example.com/dog.webp',
  sterilized: true,
  sex: 'female',
  age_group: 'adult',
  approx_age: '5',
  weight_kg: 25,
  body_condition: 'normal',
  ear_notch_done: false,
  coat_description: 'Brown',
  temperament: 'Friendly',
  capture_address: 'Rewa road',
  landmark: 'Maheshwari sweets',
  latitude: 24.573753,
  longitude: 80.836969,
  maps_url: 'https://www.google.com/maps?q=24.573753,80.836969',
  guardian_name: 'Aayush',
  guardian_phone: '9479852526',
  medical_conditions: 'Good',
  medical_history: 'Vaccinated',
  latest_vaccination: {
    vaccine_name: 'Anti-Rabies',
    date_given: '2026-11-21',
  },
  vaccinations: [
    {
      vaccine_name: 'Anti-Rabies',
      date_given: '2026-11-21',
      next_due_date: '2027-11-21',
    },
  ],
  cases: [
    {
      pickup_date: '2026-11-19',
      surgery_date: '2026-11-20',
      drop_date: '2026-11-23',
      procedure: 'Ovariohysterectomy',
      surgery_outcome: 'success',
    },
  ],
  ngo_contact: 'Animal Welfare NGO Helpline: +91-00000-00000',
};

describe('P8b PublicDogView (/d/:token)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    setLocale('en');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads public dog without login, renders NGO header, photo, bold details, and triggers window.print() on Save PDF', async () => {
    const spy = vi.spyOn(publicDogsApi, 'getPublicDog').mockResolvedValue(SAMPLE_PUBLIC_DOG);
    const printSpy = vi.fn();
    Object.defineProperty(window, 'print', { value: printSpy, configurable: true });

    const { wrapper, router } = await mountPublicDog('tok-abc');
    await flushPromises();

    expect(router.currentRoute.value.path).toBe('/d/tok-abc');
    expect(spy).toHaveBeenCalledWith('tok-abc');

    expect(wrapper.find('[data-testid="public-dog-code"]').text()).toBe('ZAL-011');
    expect(wrapper.find('[data-testid="public-dog-photo"]').attributes('src')).toBe(
      'https://example.com/dog.webp',
    );
    expect(wrapper.find('[data-testid="public-sterilization-badge"]').text()).toContain('Sterilized');
    expect(wrapper.find('[data-testid="public-ngo-contact"]').text()).toContain(
      'Animal Welfare NGO Helpline',
    );
    expect(wrapper.find('a[href="https://www.google.com/maps?q=24.573753,80.836969"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="public-generated-date"]').text()).toContain('Generated on');
    expect(wrapper.find('[data-testid="public-guardian-name"]').text()).toContain('Aayush');
    expect(wrapper.find('[data-testid="public-guardian-phone"]').text()).toContain('9479852526');
    expect(wrapper.text()).toContain('Rewa road');
    expect(wrapper.text()).toContain('Maheshwari sweets');
    expect(wrapper.text()).toContain('25 kg');
    expect(wrapper.text()).toContain('Anti-Rabies');

    await wrapper.find('[data-testid="public-download-pdf-btn"]').trigger('click');
    expect(printSpy).toHaveBeenCalledTimes(1);
  });

  it('handles 404 (disabled/missing) and 500 error with Retry', async () => {
    vi.spyOn(publicDogsApi, 'getPublicDog').mockRejectedValueOnce({ status: 404, message: 'Not found' });
    const { wrapper: nfWrapper } = await mountPublicDog('bad-tok');
    await flushPromises();
    expect(nfWrapper.find('[data-testid="public-dog-not-found"]').exists()).toBe(true);

    vi.restoreAllMocks();
    const retrySpy = vi
      .spyOn(publicDogsApi, 'getPublicDog')
      .mockRejectedValueOnce({ status: 500, message: 'Server error' })
      .mockResolvedValueOnce(SAMPLE_PUBLIC_DOG);

    const { wrapper: errWrapper } = await mountPublicDog('tok-abc');
    await flushPromises();
    const errBox = errWrapper.find('[data-testid="public-dog-error"]');
    expect(errBox.exists()).toBe(true);
    expect(errBox.attributes('role')).toBe('alert');

    await errBox.find('button').trigger('click');
    await flushPromises();
    expect(retrySpy).toHaveBeenCalledTimes(2);
    expect(errWrapper.find('[data-testid="public-dog-code"]').text()).toBe('ZAL-011');
  });
});
