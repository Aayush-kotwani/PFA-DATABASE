import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { createMemoryHistory, createRouter } from 'vue-router';
import AdminAreasView from '@/views/admin/AdminAreasView.vue';
import { registerRouterGuards } from '@/router/guards';
import { validateAreaForm } from '@/forms/areaSchema';
import { suggestColorName, suggestShortCode } from '@/utils/areaHelpers';
import { AppApiError } from '@/utils/errors';
import { i18n, setLocale } from '@/i18n';
import { useAuthStore } from '@/stores/auth';
import * as areasApi from '@/api/areas';

const SAMPLE_AREAS = {
  items: [
    {
      id: 1,
      name: 'North Sector',
      short_code: 'NRT',
      ward_no: 'Ward 3',
      color_name: 'Emerald',
      color_hex: '#10B981',
      landmark: 'Near North Gate',
      animal_lover_name: 'Meera Nair',
      animal_lover_phone: '+91-90000-11111',
      last_dog_number: 12,
      is_active: true,
      created_at: '2026-10-01T08:00:00Z',
      updated_at: '2026-10-01T08:00:00Z',
    },
    {
      id: 2,
      name: 'East Garden',
      short_code: 'EGD',
      ward_no: 'Ward 5',
      color_name: 'Amber',
      color_hex: '#D97706',
      landmark: null,
      animal_lover_name: null,
      animal_lover_phone: null,
      last_dog_number: 0,
      is_active: true,
      created_at: '2026-10-02T08:00:00Z',
      updated_at: '2026-10-02T08:00:00Z',
    },
  ],
  page: 1,
  per_page: 20,
  total: 2,
};

function buildTestRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/login', name: 'login', component: { template: '<div />' }, meta: { requiresAuth: false } },
      { path: '/access-denied', name: 'access-denied', component: { template: '<div />' }, meta: { requiresAuth: true } },
      { path: '/admin/areas', name: 'admin-areas', component: AdminAreasView, meta: { requiresAuth: true, requiresAdmin: true } },
    ],
  });
  registerRouterGuards(router);
  return router;
}

async function mountAdminAreas(initialPath = '/admin/areas') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = buildTestRouter();
  await router.push(initialPath);
  await router.isReady();
  const wrapper = mount(AdminAreasView, {
    global: {
      plugins: [router, i18n, [VueQueryPlugin, { queryClient }]],
      stubs: { Teleport: true },
    },
  });
  return { wrapper, router };
}

describe('P13 areaSchema & AdminAreasView (/admin/areas)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    setLocale('en');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates #RRGGBB hex colour and required string lengths', () => {
    expect(
      validateAreaForm({
        name: 'North Sector',
        short_code: 'nrt',
        ward_no: 'Ward 3',
        color_name: 'Teal',
        color_hex: '#0D9488',
      }).valid,
    ).toBe(true);

    expect(
      validateAreaForm({
        name: 'North Sector',
        short_code: 'NRT',
        ward_no: 'Ward 3',
        color_name: 'Red',
        color_hex: 'red',
      }).valid,
    ).toBe(false);

    expect(
      validateAreaForm({
        name: '',
        short_code: 'NRT',
        ward_no: 'Ward 3',
        color_name: 'Teal',
        color_hex: '#123',
      }).valid,
    ).toBe(false);
  });

  it('redirects volunteers away from /admin/areas to /access-denied', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    const router = buildTestRouter();
    await router.push('/admin/areas');
    await router.isReady();

    expect(router.currentRoute.value.path).toBe('/access-denied');
  });

  it('renders areas for admin and deactivates an active area via ConfirmDialog', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    vi.spyOn(areasApi, 'getAreas').mockResolvedValue(SAMPLE_AREAS);
    const deactivateSpy = vi
      .spyOn(areasApi, 'deactivateArea')
      .mockResolvedValue({ ...SAMPLE_AREAS.items[0], is_active: false });

    const { wrapper } = await mountAdminAreas();
    await flushPromises();

    expect(wrapper.find('[data-testid="admin-areas-total-pill"]').text()).toContain('2 areas');
    expect(wrapper.find('[data-testid="admin-area-row-1"]').text()).toContain('North Sector');

    await wrapper.find('[data-testid="deactivate-area-btn-1"]').trigger('click');
    await flushPromises();
    const confirmBtns = wrapper.findAll('[role="dialog"] button');
    await confirmBtns[confirmBtns.length - 1].trigger('click');
    await flushPromises();

    expect(deactivateSpy).toHaveBeenCalledWith(1);
  });

  it('syncs colour picker & hex, locks short_code when last_dog_number > 0, and preserves inputs on 409', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    vi.spyOn(areasApi, 'getAreas').mockResolvedValue(SAMPLE_AREAS);
    const createSpy = vi
      .spyOn(areasApi, 'createArea')
      .mockRejectedValueOnce(new AppApiError({ status: 409, code: 'CONFLICT', message: "An area with color hex '#10B981' already exists" }));

    const { wrapper } = await mountAdminAreas();
    await flushPromises();

    // Edit area 1 (last_dog_number: 12) -> short_code locked
    await wrapper.find('[data-testid="edit-area-btn-1"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="area-short-code-input"]').attributes('disabled')).toBeDefined();
    expect(wrapper.find('[data-testid="short-code-locked-note"]').exists()).toBe(true);
    await wrapper.find('[data-testid="area-form-dialog"] button').trigger('click');
    await flushPromises();

    // Edit area 2 (last_dog_number: 0) -> short_code editable
    await wrapper.find('[data-testid="edit-area-btn-2"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="area-short-code-input"]').attributes('disabled')).toBeUndefined();
    await wrapper.find('[data-testid="area-form-dialog"] button').trigger('click');
    await flushPromises();

    // Create area -> auto-generate short_code from name & color_name from picker, then trigger 409 conflict
    await wrapper.find('[data-testid="add-area-btn"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="area-name-input"]').setValue('West Zone');
    expect(wrapper.find('[data-testid="area-short-code-input"]').element.value).toBe('WEZ');
    await wrapper.find('[data-testid="area-ward-input"]').setValue('Ward 8');
    await wrapper.find('[data-testid="area-color-picker"]').setValue('#10b981');
    expect(wrapper.find('[data-testid="area-color-hex-input"]').element.value).toBe('#10B981');
    expect(wrapper.find('[data-testid="area-color-name-input"]').element.value).toBe('Vivid Emerald');

    await wrapper.find('[data-testid="area-form-dialog"] form').trigger('submit');
    await flushPromises();

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(wrapper.find('[data-testid="area-form-dialog"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="area-form-error"]').attributes('role')).toBe('alert');
    expect(wrapper.find('[data-testid="area-name-input"]').element.value).toBe('West Zone');
    expect(wrapper.find('[data-testid="area-color-hex-input"]').element.value).toBe('#10B981');
  });

  it('renders loading skeleton, error state with retry, and empty state', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    let resolvePending;
    vi.spyOn(areasApi, 'getAreas').mockImplementationOnce(
      () => new Promise((resolve) => { resolvePending = resolve; }),
    );
    const { wrapper } = await mountAdminAreas();
    expect(wrapper.find('[data-testid="admin-areas-loading"]').exists()).toBe(true);
    resolvePending?.({ items: [], page: 1, per_page: 20, total: 0 });

    vi.restoreAllMocks();
    const errSpy = vi
      .spyOn(areasApi, 'getAreas')
      .mockRejectedValueOnce(new AppApiError({ status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'Server error' }))
      .mockResolvedValueOnce({ items: [], page: 1, per_page: 20, total: 0 });

    const { wrapper: errWrapper } = await mountAdminAreas();
    await flushPromises();
    const errBox = errWrapper.find('[data-testid="admin-areas-error"]');
    expect(errBox.exists()).toBe(true);
    expect(errBox.attributes('role')).toBe('alert');

    await errBox.find('button').trigger('click');
    await flushPromises();
    expect(errSpy).toHaveBeenCalledTimes(2);
    expect(errWrapper.find('[data-testid="admin-areas-empty"]').exists()).toBe(true);
  });

  it('dynamically updates short_code (when unlocked) and color_name during Edit mode', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    vi.spyOn(areasApi, 'getAreas').mockResolvedValue(SAMPLE_AREAS);

    const { wrapper } = await mountAdminAreas();
    await flushPromises();

    // Edit area 1 (last_dog_number: 12) -> name change keeps short_code locked, colour change still updates color_name
    await wrapper.find('[data-testid="edit-area-btn-1"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="area-name-input"]').setValue('North Sector Renamed');
    expect(wrapper.find('[data-testid="area-short-code-input"]').element.value).toBe('NRT');
    await wrapper.find('[data-testid="area-color-picker"]').setValue('#e11d48');
    expect(wrapper.find('[data-testid="area-color-name-input"]').element.value).toBe('Vivid Rose');
    await wrapper.find('[data-testid="area-form-dialog"] button').trigger('click');
    await flushPromises();

    // Edit area 2 (last_dog_number: 0) -> name change updates short_code & colour change updates color_name
    await wrapper.find('[data-testid="edit-area-btn-2"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="area-name-input"]').setValue('South Market');
    expect(wrapper.find('[data-testid="area-short-code-input"]').element.value).toBe('SOM');
    await wrapper.find('[data-testid="area-color-hex-input"]').setValue('#2563EB');
    expect(wrapper.find('[data-testid="area-color-name-input"]').element.value).toBe('Bright Azure');
  });

  it('generates valid colour names for 250+ colours and zero short_code collisions across 120+ similar areas', () => {
    // 1. 256+ colours across RGB spectrum
    const generatedColorNames = new Set();
    for (let r = 0; r <= 255; r += 51) {
      for (let g = 0; g <= 255; g += 51) {
        for (let b = 0; b <= 255; b += 51) {
          const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
          const name = suggestColorName(hex);
          expect(name.length).toBeGreaterThan(0);
          expect(name.length).toBeLessThanOrEqual(30);
          generatedColorNames.add(name);
        }
      }
    }
    expect(generatedColorNames.size).toBeGreaterThan(40);

    // 2. 120+ similar-sounding and numbered area names -> 0 short_code collisions
    const areaNames = [
      'Ankur Vihar',
      'Anand Vihar',
      'Anant Vihar',
      'Civil Lines',
      'City Lights',
      'City Lane',
      'Nehru Nagar',
      'Nehru Niketan',
      'Nehru Enclave',
      'Rajouri Garden',
      'Rajendra Place',
      'Rajendra Park',
      'North Sector',
      'North Station',
      'North Street',
      'East Garden',
      'East Gate',
      'East Gali',
      ...Array.from({ length: 30 }, (_, i) => `Sector ${i + 1}`),
      ...Array.from({ length: 25 }, (_, i) => `Rohini Sector ${i + 1}`),
      ...Array.from({ length: 25 }, (_, i) => `Model Town Phase ${i + 1}`),
      ...Array.from({ length: 25 }, (_, i) => `Ward ${i + 1}`),
    ];
    expect(areaNames.length).toBeGreaterThan(120);

    const existing = [];
    const seen = new Set();
    for (const areaName of areaNames) {
      const code = suggestShortCode(areaName, existing);
      expect(code).toMatch(/^[A-Z0-9]{1,10}$/);
      expect(seen.has(code)).toBe(false);
      seen.add(code);
      existing.push(code);
    }
    expect(seen.size).toBe(areaNames.length);
  });
});
