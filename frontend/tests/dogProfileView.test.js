import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { createMemoryHistory, createRouter } from 'vue-router';
import DogProfileView from '@/views/dogs/DogProfileView.vue';
import { validateCaseForm } from '@/forms/caseSchema';
import { validateVaccinationForm } from '@/forms/vaccinationSchema';
import { i18n, setLocale } from '@/i18n';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import * as dogsApi from '@/api/dogs';
import * as photosApi from '@/api/photos';
import * as casesApi from '@/api/cases';
import * as vaxApi from '@/api/vaccinations';

function buildRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/dogs', component: { template: '<div />' } },
      { path: '/dogs/:id', component: DogProfileView },
      { path: '/dogs/:id/edit', component: { template: '<div />' } },
      { path: '/dogs/:id/tag', component: { template: '<div />' } },
    ],
  });
}

async function mountProfile(id = '11', query = '') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = buildRouter();
  await router.push(query ? `/dogs/${id}?${query}` : `/dogs/${id}`);
  await router.isReady();
  const wrapper = mount(DogProfileView, {
    global: {
      plugins: [router, i18n, [VueQueryPlugin, { queryClient }]],
      stubs: { Teleport: true },
    },
  });
  return { wrapper, router };
}

const SAMPLE_DOG = {
  id: 11,
  dog_code: 'ZAL-011',
  dog_name: 'Sheru',
  status: 'recovering',
  sex: 'female',
  age_group: 'adult',
  approx_age: '2 yrs',
  weight_kg: 14.5,
  body_condition: 'normal',
  coat_description: 'Brown',
  temperament: 'Calm',
  ear_notch_done: true,
  is_pregnant: false,
  capture_address: 'Market Road',
  landmark: 'Near Clock Tower',
  latitude: 19.07,
  longitude: 72.87,
  maps_url: 'https://maps.google.com/?q=19.07,72.87',
  guardian_name: 'Kiran',
  guardian_phone: '+91-99000-11111',
  medical_conditions: null,
  medical_history: null,
  area: { id: 1, name: 'Zone Alpha', color_hex: '#0D9488', ward: 'W1' },
};

const SAMPLE_CASES = {
  items: [
    {
      id: 101,
      dog_id: 11,
      pickup_date: '2026-11-20',
      surgery_date: '2026-11-21',
      drop_date: null,
      procedure: 'Ovariohysterectomy',
      surgeon_name: 'Dr. Rao',
      surgery_outcome: 'success',
      case_issue: 'Limping on right hind leg',
      post_op_notes: 'Stable',
    },
  ],
  page: 1,
  per_page: 50,
  total: 1,
};

const SAMPLE_VAX = {
  items: [
    {
      id: 201,
      dog_id: 11,
      vaccine_name: 'Anti-Rabies',
      date_given: '2026-11-21',
      next_due_date: '2027-11-21',
      batch_no: 'RB-22',
      given_by: 'Dr. Rao',
      notes: '1ml SC',
    },
  ],
  page: 1,
  per_page: 50,
  total: 1,
};

const SAMPLE_PHOTOS = {
  items: [
    {
      id: 301,
      dog_id: 11,
      photo_type: 'intake',
      is_primary: true,
      url: 'https://example.com/photo.webp',
    },
  ],
};

describe('P6 DogProfileView, Schemas & RBAC', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    setLocale('en');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('caseSchema and vaccinationSchema enforce date ordering rules', () => {
    expect(
      validateCaseForm({ pickup_date: '2026-11-20', surgery_date: '2026-11-19' }).success,
    ).toBe(false);
    expect(
      validateCaseForm({
        pickup_date: '2026-11-20',
        surgery_date: '2026-11-21',
        drop_date: '2026-11-20',
      }).success,
    ).toBe(false);
    expect(
      validateCaseForm({
        pickup_date: '2026-11-20',
        surgery_date: '2026-11-21',
        drop_date: '2026-11-24',
      }).success,
    ).toBe(true);

    expect(
      validateVaccinationForm({
        vaccine_name: 'Anti-Rabies',
        date_given: '2026-11-20',
        next_due_date: '2026-11-19',
      }).success,
    ).toBe(false);
    expect(
      validateVaccinationForm({
        vaccine_name: 'Anti-Rabies',
        date_given: '2026-11-20',
        next_due_date: '2027-11-20',
      }).success,
    ).toBe(true);
  });

  it('Admin sees guardian_phone, Delete controls, Rotate QR Token, and revokes QR blob URL on unmount', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Clinic Lead', role: 'admin' });

    vi.spyOn(dogsApi, 'getDog').mockResolvedValue(SAMPLE_DOG);
    vi.spyOn(photosApi, 'getDogPhotos').mockResolvedValue(SAMPLE_PHOTOS);
    vi.spyOn(casesApi, 'getDogCases').mockResolvedValue(SAMPLE_CASES);
    vi.spyOn(vaxApi, 'getDogVaccinations').mockResolvedValue(SAMPLE_VAX);
    const qrSpy = vi
      .spyOn(dogsApi, 'getDogQrBlob')
      .mockResolvedValue(new Blob(['png'], { type: 'image/png' }));
    const rotateSpy = vi
      .spyOn(dogsApi, 'rotateDogToken')
      .mockResolvedValue({ public_token: 'new-tok' });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:qr-1');
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const { wrapper } = await mountProfile('11');
    await flushPromises();

    expect(wrapper.find('[data-testid="dog-profile-hero"]').text()).toContain('ZAL-011');
    expect(wrapper.find('[data-testid="overview-guardian-phone"]').text()).toContain('+91-99000-11111');
    expect(wrapper.find('[data-testid="delete-dog-btn"]').exists()).toBe(true);

    await wrapper.find('[data-testid="tab-cases"]').trigger('click');
    expect(wrapper.find('[data-testid="delete-case-btn"]').exists()).toBe(true);

    await wrapper.find('[data-testid="tab-qr"]').trigger('click');
    await flushPromises();
    expect(qrSpy).toHaveBeenCalledWith('11');
    expect(wrapper.find('[data-testid="dog-qr-image"]').attributes('src')).toBe('blob:qr-1');
    expect(wrapper.find('[data-testid="rotate-qr-btn"]').exists()).toBe(true);

    await wrapper.find('[data-testid="rotate-qr-btn"]').trigger('click');
    await flushPromises();
    // Confirm dialog confirm button (last button inside ConfirmDialog)
    const dialogButtons = wrapper.find('[role="dialog"]').findAll('button');
    await dialogButtons[dialogButtons.length - 1].trigger('click');
    await flushPromises();
    expect(rotateSpy).toHaveBeenCalledWith('11');

    wrapper.unmount();
    expect(revokeSpy).toHaveBeenCalledWith('blob:qr-1');
  });

  it('Volunteer never sees guardian_phone, Delete buttons, or Rotate QR Token', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    vi.spyOn(dogsApi, 'getDog').mockResolvedValue(SAMPLE_DOG);
    vi.spyOn(photosApi, 'getDogPhotos').mockResolvedValue(SAMPLE_PHOTOS);
    vi.spyOn(casesApi, 'getDogCases').mockResolvedValue(SAMPLE_CASES);
    vi.spyOn(vaxApi, 'getDogVaccinations').mockResolvedValue(SAMPLE_VAX);
    vi.spyOn(dogsApi, 'getDogQrBlob').mockResolvedValue(new Blob(['png'], { type: 'image/png' }));
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:qr-vol');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const { wrapper } = await mountProfile('11');
    await flushPromises();

    expect(wrapper.find('[data-testid="overview-guardian-phone"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="delete-dog-btn"]').exists()).toBe(false);

    await wrapper.find('[data-testid="tab-cases"]').trigger('click');
    expect(wrapper.find('[data-testid="delete-case-btn"]').exists()).toBe(false);

    await wrapper.find('[data-testid="tab-vaccinations"]').trigger('click');
    expect(wrapper.find('[data-testid="delete-vaccination-btn"]').exists()).toBe(false);

    await wrapper.find('[data-testid="tab-photos"]').trigger('click');
    expect(wrapper.find('[data-testid="delete-photo-btn"]').exists()).toBe(false);

    await wrapper.find('[data-testid="tab-qr"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="rotate-qr-btn"]').exists()).toBe(false);
  });

  it('renders ErrorState with role="alert" and Retry on fetch failure', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    const dogSpy = vi
      .spyOn(dogsApi, 'getDog')
      .mockRejectedValueOnce(new Error('Not found'))
      .mockResolvedValueOnce(SAMPLE_DOG);
    vi.spyOn(photosApi, 'getDogPhotos').mockResolvedValue(SAMPLE_PHOTOS);
    vi.spyOn(casesApi, 'getDogCases').mockResolvedValue(SAMPLE_CASES);
    vi.spyOn(vaxApi, 'getDogVaccinations').mockResolvedValue(SAMPLE_VAX);

    const { wrapper } = await mountProfile('999');
    await flushPromises();

    const errBox = wrapper.find('[data-testid="dog-profile-error"]');
    expect(errBox.exists()).toBe(true);
    expect(errBox.attributes('role')).toBe('alert');

    await errBox.find('button').trigger('click');
    await flushPromises();
    expect(dogSpy).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[data-testid="dog-profile-hero"]').text()).toContain('ZAL-011');
  });

  it('pushes severity: "error" toast on setPrimary failure and enforces 15-photo cap & URL refresh', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });
    const uiStore = useUiStore();

    const fifteenPhotos = {
      items: Array.from({ length: 15 }, (_, idx) => ({
        id: 500 + idx,
        dog_id: 11,
        photo_type: 'intake',
        is_primary: idx === 0,
        url: `https://example.com/photo-${idx}.webp`,
      })),
    };

    vi.spyOn(dogsApi, 'getDog').mockResolvedValue(SAMPLE_DOG);
    const photosSpy = vi.spyOn(photosApi, 'getDogPhotos').mockResolvedValue(fifteenPhotos);
    vi.spyOn(casesApi, 'getDogCases').mockResolvedValue(SAMPLE_CASES);
    vi.spyOn(vaxApi, 'getDogVaccinations').mockResolvedValue(SAMPLE_VAX);
    vi.spyOn(photosApi, 'updateDogPhoto').mockRejectedValueOnce(new Error('Patch failed'));

    const { wrapper } = await mountProfile('11');
    await flushPromises();

    await wrapper.find('[data-testid="tab-photos"]').trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-testid="photo-count-badge"]').text()).toBe('15 / 15');
    expect(wrapper.find('[data-testid="add-photo-btn"]').attributes('disabled')).toBeDefined();

    await wrapper.find('[data-testid="set-primary-photo-btn"]').trigger('click');
    await flushPromises();
    expect(uiStore.toasts.some((item) => item.severity === 'error')).toBe(true);

    // Image error triggers photosQuery.refetch() once per photo
    const img = wrapper.find('[data-testid="dog-photos-tab"] img');
    await img.trigger('error');
    await img.trigger('error');
    await flushPromises();
    expect(photosSpy).toHaveBeenCalledTimes(2);
  });

  it('activates vaccinations tab when mounted with ?tab=vaccinations and reacts to query changes', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    vi.spyOn(dogsApi, 'getDog').mockResolvedValue(SAMPLE_DOG);
    vi.spyOn(photosApi, 'getDogPhotos').mockResolvedValue(SAMPLE_PHOTOS);
    vi.spyOn(casesApi, 'getDogCases').mockResolvedValue(SAMPLE_CASES);
    vi.spyOn(vaxApi, 'getDogVaccinations').mockResolvedValue(SAMPLE_VAX);

    const { wrapper, router } = await mountProfile('1', 'tab=vaccinations');
    await flushPromises();

    expect(wrapper.find('[data-testid="tab-vaccinations"]').attributes('aria-selected')).toBe('true');
    expect(wrapper.find('[data-testid="dog-vaccinations-tab"]').exists()).toBe(true);

    await router.push('/dogs/1?tab=cases');
    await flushPromises();
    expect(wrapper.find('[data-testid="tab-cases"]').attributes('aria-selected')).toBe('true');
    expect(wrapper.find('[data-testid="dog-cases-tab"]').exists()).toBe(true);
  });
});
