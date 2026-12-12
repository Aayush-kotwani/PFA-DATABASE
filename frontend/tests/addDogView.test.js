import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { createMemoryHistory, createRouter } from 'vue-router';
import { defineComponent } from 'vue';
import AddDogView from '@/views/dogs/AddDogView.vue';
import { validateDogStep } from '@/forms/dogSchema';
import { ADD_DOG_DRAFT_KEY, useDogDraft } from '@/composables/useDogDraft';
import { useGeolocation } from '@/composables/useGeolocation';
import { useImageCapture } from '@/composables/useImageCapture';
import { i18n, setLocale } from '@/i18n';
import { useAuthStore } from '@/stores/auth';
import * as areasApi from '@/api/areas';
import * as dogsApi from '@/api/dogs';
import * as photosApi from '@/api/photos';

vi.mock('browser-image-compression', () => ({
  default: vi.fn(async (file) => new File(['compressed'], file.name, { type: 'image/webp' })),
}));

function buildRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/dogs/new', component: AddDogView },
      { path: '/dogs/:id', component: { template: '<div />' } },
      { path: '/dogs/:id/tag', component: { template: '<div />' } },
    ],
  });
}

async function mountAddDog() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = buildRouter();
  await router.push('/dogs/new');
  await router.isReady();
  return mount(AddDogView, {
    global: {
      plugins: [router, i18n, [VueQueryPlugin, { queryClient }]],
    },
  });
}

const SAMPLE_AREAS = {
  items: [{ id: 1, name: 'Zone Alpha', short_code: 'ZAL', color_hex: '#0D9488', ward_no: 'W1' }],
  page: 1,
  per_page: 100,
  total: 1,
};

describe('P5 Add Dog Schema, Composables & Wizard', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    setLocale('en');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('dogSchema validates required area_id, landmark, sex, lat/lng ranges, weight_kg, and rejects invalid enums', () => {
    expect(validateDogStep(2, { area_id: '', landmark: 'Near Gate' }).success).toBe(false);
    expect(validateDogStep(2, { area_id: 1, landmark: '' }).success).toBe(false);
    expect(validateDogStep(2, { area_id: 1, landmark: 'Near Gate', latitude: 95 }).success).toBe(false);
    expect(validateDogStep(2, { area_id: 1, landmark: 'Near Gate', longitude: -190 }).success).toBe(false);
    expect(validateDogStep(2, { area_id: 1, landmark: 'Near Gate', latitude: 19.07, longitude: 72.87 }).success).toBe(true);

    expect(validateDogStep(3, { sex: '', status: 'registered' }).success).toBe(false);
    expect(validateDogStep(3, { sex: 'invalid', status: 'registered' }).success).toBe(false);
    expect(validateDogStep(3, { sex: 'female', weight_kg: 155, status: 'registered' }).success).toBe(false);
    expect(validateDogStep(3, { dog_name: 'Sheru1', sex: 'female', status: 'registered' }).success).toBe(false);
    expect(validateDogStep(3, { dog_name: 'Sheru', sex: 'female', weight_kg: 14.5, status: 'registered' }).success).toBe(true);
    expect(validateDogStep(4, { guardian_name: 'Ramesh2', guardian_phone: '' }).success).toBe(false);
    expect(validateDogStep(4, { guardian_name: 'Ramesh', guardian_phone: '12345' }).success).toBe(false);
    expect(validateDogStep(4, { guardian_name: 'Ramesh', guardian_phone: '9811100000' }).success).toBe(true);
  });

  it('useDogDraft saves/restores draft with timestamp and clears on clearDraft or logout()', () => {
    const auth = useAuthStore();
    const draft = useDogDraft();
    expect(draft.hasDraft.value).toBe(false);

    draft.saveDraftNow({ area_id: '1', landmark: 'Near Gate' });
    expect(draft.hasDraft.value).toBe(true);
    expect(draft.savedAt.value).toBeTruthy();
    expect(draft.restoreDraft()).toEqual({ area_id: '1', landmark: 'Near Gate' });

    auth.logout();
    expect(localStorage.getItem(ADD_DOG_DRAFT_KEY)).toBeNull();

    draft.saveDraftNow({ area_id: '1' });
    draft.clearDraft();
    expect(draft.hasDraft.value).toBe(false);
    expect(localStorage.getItem(ADD_DOG_DRAFT_KEY)).toBeNull();
  });

  it('useGeolocation handles success and permission denied', async () => {
    Object.defineProperty(navigator, 'geolocation', {
      value: {
        getCurrentPosition: vi.fn((ok) =>
          ok({ coords: { latitude: 19.0760123, longitude: 72.8777123, accuracy: 12.4 } }),
        ),
      },
      configurable: true,
    });

    const geo = useGeolocation();
    expect(await geo.locate()).toBe(true);
    expect(geo.lat.value).toBe(19.076012);
    expect(geo.lng.value).toBe(72.877712);
    expect(geo.accuracy.value).toBe(12);

    Object.defineProperty(navigator, 'geolocation', {
      value: {
        getCurrentPosition: vi.fn((_ok, err) => err({ code: 1 })),
      },
      configurable: true,
    });
    expect(await geo.locate()).toBe(false);
    expect(geo.error.value).toBe('GEOLOCATION_DENIED');
  });

  it('useImageCapture rejects invalid MIME, compresses valid image, and revokes URL on unmount', async () => {
    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-url');
    const revokeUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    let cap;
    const Host = defineComponent({
      setup() {
        cap = useImageCapture();
        return {};
      },
      template: '<div />',
    });

    const wrapper = mount(Host);
    const badFile = new File(['txt'], 'notes.txt', { type: 'text/plain' });
    expect(await cap.processFile(badFile)).toBe(false);
    expect(cap.error.value).toBe('INVALID_IMAGE_TYPE');

    const goodFile = new File(['imgdata'], 'dog.jpg', { type: 'image/jpeg' });
    expect(await cap.processFile(goodFile)).toBe(true);
    expect(createUrlSpy).toHaveBeenCalledTimes(1);
    expect(cap.previewUrl.value).toBe('blob:mock-url');
    expect(cap.compressedFile.value).toBeTruthy();

    wrapper.unmount();
    expect(revokeUrlSpy).toHaveBeenCalledWith('blob:mock-url');
  });

  it('AddDogView blocks invalid step, saves dog + photo once, and retries ONLY photo on upload failure', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-preview');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(areasApi, 'getAreas').mockResolvedValue(SAMPLE_AREAS);

    const createSpy = vi.spyOn(dogsApi, 'createDog').mockResolvedValue({
      id: 77,
      dog_code: 'ZAL-077',
    });
    const uploadSpy = vi
      .spyOn(photosApi, 'uploadDogPhoto')
      .mockRejectedValueOnce(new Error('Upload timeout'))
      .mockResolvedValueOnce({ id: 901, dog_id: 77 });

    const wrapper = await mountAddDog();
    await flushPromises();

    // Skip button is removed and Next without photo stays on Step 1 with role="alert"
    expect(wrapper.find('[data-testid="skip-photo-btn"]').exists()).toBe(false);
    await wrapper.find('[data-testid="wizard-next-btn"]').trigger('click');
    expect(wrapper.find('[data-testid="photo-error"]').attributes('role')).toBe('alert');
    expect(wrapper.find('[data-testid="step2-area-select"]').exists()).toBe(false);

    // Attach photo on Step 1 (clears required error)
    const fileInput = wrapper.find('[data-testid="photo-gallery-input"]');
    const validFile = new File(['img'], 'intake.jpg', { type: 'image/jpeg' });
    Object.defineProperty(fileInput.element, 'files', { value: [validFile], configurable: true });
    await fileInput.trigger('change');
    await flushPromises();
    expect(wrapper.find('[data-testid="photo-error"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="photo-preview-box"]').exists()).toBe(true);

    // Step 1 -> Step 2
    await wrapper.find('[data-testid="wizard-next-btn"]').trigger('click');
    // Step 2 without area_id must stay on Step 2
    await wrapper.find('[data-testid="wizard-next-btn"]').trigger('click');
    expect(wrapper.find('[data-testid="step2-area-select"]').exists()).toBe(true);

    // Select area and landmark, then advance to Step 3
    await wrapper.find('[data-testid="step2-area-select"]').setValue('1');
    await wrapper.find('#dog-landmark').setValue('Near Main Gate');
    await wrapper.find('[data-testid="wizard-next-btn"]').trigger('click'); // -> 3
    // Step 3 requires explicit sex selection
    await wrapper.find('[data-testid="wizard-next-btn"]').trigger('click');
    expect(wrapper.find('#err-sex').exists()).toBe(true);
    await wrapper.find('[data-testid="dog-name-input"]').setValue('Sheru');
    await wrapper.find('[data-testid="sex-btn-unknown"]').trigger('click');
    await wrapper.find('[data-testid="wizard-next-btn"]').trigger('click'); // -> 4
    expect(wrapper.find('[data-testid="phone-prefix-91"]').text()).toBe('+91');
    await wrapper.find('[data-testid="step4-phone-input"]').setValue('9811100000');
    await wrapper.find('[data-testid="wizard-next-btn"]').trigger('click'); // -> 5

    // Save: dog succeeds, first photo upload fails
    await wrapper.find('[data-testid="wizard-save-btn"]').trigger('click');
    await flushPromises();

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(createSpy.mock.calls[0][0].dog_name).toBe('Sheru');
    expect(createSpy.mock.calls[0][0].landmark).toBe('Near Main Gate');
    expect(createSpy.mock.calls[0][0].sex).toBe('unknown');
    expect(createSpy.mock.calls[0][0].guardian_phone).toBe('9811100000');
    expect(uploadSpy).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(ADD_DOG_DRAFT_KEY)).toBeNull();
    expect(wrapper.find('[data-testid="photo-retry-card"]').exists()).toBe(true);

    // Retry photo upload: must NOT call createDog again
    await wrapper.find('[data-testid="retry-photo-btn"]').trigger('click');
    await flushPromises();

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(createSpy.mock.calls[0][0].dog_name).toBe('Sheru');
    expect(createSpy.mock.calls[0][0].landmark).toBe('Near Main Gate');
    expect(createSpy.mock.calls[0][0].sex).toBe('unknown');
    expect(createSpy.mock.calls[0][0].guardian_phone).toBe('9811100000');
    expect(uploadSpy).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[data-testid="dog-saved-success"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="saved-dog-code"]').text()).toBe('ZAL-077');
    expect(wrapper.find('[data-testid="saved-dog-photo"]').attributes('src')).toBe('blob:mock-preview');
  });
});
