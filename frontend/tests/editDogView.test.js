import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { createMemoryHistory, createRouter } from 'vue-router';
import EditDogView from '@/views/dogs/EditDogView.vue';
import { buildDogUpdatePayload, validateDogUpdate } from '@/forms/dogSchema';
import { i18n, setLocale } from '@/i18n';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import * as dogsApi from '@/api/dogs';

function buildRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/dogs', component: { template: '<div />' } },
      { path: '/dogs/:id', component: { template: '<div />' } },
      { path: '/dogs/:id/edit', component: EditDogView },
    ],
  });
}

async function mountEditDog(id = '11') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = buildRouter();
  await router.push(`/dogs/${id}/edit`);
  await router.isReady();
  const wrapper = mount(EditDogView, {
    global: {
      plugins: [router, i18n, [VueQueryPlugin, { queryClient }]],
    },
  });
  return { wrapper, router };
}

const SAMPLE_DOG = {
  id: 11,
  dog_code: 'ZAL-011',
  dog_name: 'Sheru',
  area_id: 1,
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
  guardian_name: 'Kiran',
  guardian_phone: '+91-99000-11111',
  medical_conditions: 'None',
  medical_history: 'Vaccinated',
  area: { id: 1, name: 'Zone Alpha', color_hex: '#0D9488', ward: 'W1' },
};

describe('P7 EditDogView & dogUpdateSchema', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    setLocale('en');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('dogUpdateSchema validates ranges and buildDogUpdatePayload excludes area_id and conditional guardian_phone', () => {
    expect(validateDogUpdate({ sex: 'female', status: 'released', landmark: '' }).success).toBe(false);
    expect(validateDogUpdate({ sex: 'female', status: 'released', landmark: 'Gate', weight_kg: 155 }).success).toBe(false);
    expect(validateDogUpdate({ sex: 'female', status: 'released', landmark: 'Gate', latitude: 95 }).success).toBe(false);
    expect(validateDogUpdate({ sex: 'female', status: 'released', landmark: 'Gate', longitude: -185 }).success).toBe(false);

    const parsed = validateDogUpdate({
      area_id: 99,
      dog_code: 'X',
      dog_name: 'Sheru',
      sex: 'female',
      status: 'released',
      landmark: 'Near Clock Tower',
      weight_kg: 15,
      guardian_phone: '9900011111',
    });
    expect(parsed.success).toBe(true);

    const volPayload = buildDogUpdatePayload({ ...parsed.data, area_id: 99, dog_code: 'X', public_token: 'T' }, false);
    expect(volPayload).not.toHaveProperty('area_id');
    expect(volPayload).not.toHaveProperty('dog_code');
    expect(volPayload).not.toHaveProperty('public_token');
    expect(volPayload).not.toHaveProperty('guardian_phone');

    const admPayload = buildDogUpdatePayload(parsed.data, true);
    expect(admPayload.guardian_phone).toBe('9900011111');
  });

  it('Admin pre-fills guardian_phone, submits PATCH /api/dogs/{id}, and navigates to /dogs/:id', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Clinic Lead', role: 'admin' });
    const uiStore = useUiStore();

    vi.spyOn(dogsApi, 'getDog').mockResolvedValue(SAMPLE_DOG);
    const patchSpy = vi.spyOn(dogsApi, 'updateDog').mockResolvedValue({ ...SAMPLE_DOG, status: 'released' });

    const { wrapper, router } = await mountEditDog('11');
    await flushPromises();

    expect(wrapper.find('[data-testid="edit-phone-prefix-91"]').text()).toBe('+91');
    const phoneInput = wrapper.find('[data-testid="edit-guardian-phone"]');
    expect(phoneInput.exists()).toBe(true);
    expect(phoneInput.element.value).toBe('9900011111');

    await phoneInput.setValue('9900033333');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(patchSpy).toHaveBeenCalledTimes(1);
    expect(patchSpy.mock.calls[0][0]).toBe('11');
    expect(patchSpy.mock.calls[0][1].guardian_phone).toBe('9900033333');
    expect(patchSpy.mock.calls[0][1]).not.toHaveProperty('area_id');
    expect(uiStore.toasts.some((t) => t.severity === 'success')).toBe(true);
    expect(router.currentRoute.value.path).toBe('/dogs/11');
  });

  it('Volunteer does not see guardian_phone input, renders read-only AreaChip, and omits guardian_phone from PATCH', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    vi.spyOn(dogsApi, 'getDog').mockResolvedValue(SAMPLE_DOG);
    const patchSpy = vi.spyOn(dogsApi, 'updateDog').mockResolvedValue(SAMPLE_DOG);

    const { wrapper } = await mountEditDog('11');
    await flushPromises();

    expect(wrapper.find('[data-testid="edit-guardian-phone"]').exists()).toBe(false);
    expect(wrapper.text()).toContain('Zone Alpha');

    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(patchSpy).toHaveBeenCalledTimes(1);
    expect(patchSpy.mock.calls[0][1]).not.toHaveProperty('guardian_phone');
  });

  it('handles loading, 404, invalid latitude, and 500 error while preserving inputs', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    let resolveDog;
    vi.spyOn(dogsApi, 'getDog').mockReturnValueOnce(new Promise((r) => { resolveDog = r; }));
    const { wrapper: loadWrapper } = await mountEditDog('11');
    expect(loadWrapper.find('[data-testid="edit-dog-loading"]').exists()).toBe(true);
    resolveDog(SAMPLE_DOG);
    await flushPromises();
    expect(loadWrapper.find('[data-testid="edit-dog-loading"]').exists()).toBe(false);

    vi.restoreAllMocks();
    vi.spyOn(dogsApi, 'getDog').mockRejectedValueOnce({ status: 404, message: 'Not found' });
    const { wrapper: notFoundWrapper } = await mountEditDog('999');
    await flushPromises();
    expect(notFoundWrapper.find('[data-testid="edit-dog-not-found"]').exists()).toBe(true);

    vi.restoreAllMocks();
    vi.spyOn(dogsApi, 'getDog').mockResolvedValue(SAMPLE_DOG);
    const patchSpy = vi.spyOn(dogsApi, 'updateDog').mockRejectedValueOnce({ status: 500, message: 'Server error' });

    const { wrapper } = await mountEditDog('11');
    await flushPromises();

    // Invalid latitude blocks submit
    await wrapper.find('[data-testid="edit-lat-input"]').setValue('95');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();
    expect(patchSpy).not.toHaveBeenCalled();
    expect(wrapper.find('#edit-err-lat').attributes('role')).toBe('alert');

    // Fix latitude, trigger 500 -> banner shown and input preserved
    await wrapper.find('[data-testid="edit-lat-input"]').setValue('19.12');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();
    expect(patchSpy).toHaveBeenCalledTimes(1);
    expect(wrapper.find('[data-testid="edit-dog-submit-error"]').attributes('role')).toBe('alert');
    expect(wrapper.find('[data-testid="edit-lat-input"]').element.value).toBe('19.12');
  });
});
