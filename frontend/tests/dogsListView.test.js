import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { createMemoryHistory, createRouter } from 'vue-router';
import DogsListView from '@/views/dogs/DogsListView.vue';
import { cleanDogQueryParams } from '@/api/dogs';
import { i18n, setLocale } from '@/i18n';
import { useAuthStore } from '@/stores/auth';
import * as dogsApi from '@/api/dogs';
import * as areasApi from '@/api/areas';

function buildRouter(initialPath = '/dogs') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/dogs', component: DogsListView },
      { path: '/dogs/new', component: { template: '<div />' } },
      { path: '/dogs/:id', component: { template: '<div />' } },
    ],
  });
  router.push(initialPath);
  return router;
}

async function mountDogsList(initialPath = '/dogs') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = buildRouter(initialPath);
  await router.isReady();
  const wrapper = mount(DogsListView, {
    global: {
      plugins: [router, i18n, [VueQueryPlugin, { queryClient }]],
    },
  });
  return { wrapper, router };
}

const SAMPLE_AREAS = {
  items: [
    { id: 1, name: 'Zone Alpha', short_code: 'ZAL', color_hex: '#0D9488', ward_no: 'W1' },
    { id: 2, name: 'Zone Beta', short_code: 'ZBT', color_hex: '#D97706', ward_no: 'W2' },
  ],
  page: 1,
  per_page: 100,
  total: 2,
};

const SAMPLE_DOGS = {
  items: [
    {
      id: 11,
      dog_code: 'ZAL-011',
      dog_name: 'Sheru',
      status: 'released',
      sex: 'female',
      age_group: 'adult',
      ear_notch_done: true,
      landmark: 'Near Market Gate',
      maps_url: 'https://maps.google.com/?q=19.07,72.87',
      guardian_phone: '+91-99000-11111',
      area: { id: 1, name: 'Zone Alpha', color_hex: '#0D9488', ward: 'W1' },
    },
    {
      id: 12,
      dog_code: 'ZBT-012',
      status: 'recovering',
      sex: 'male',
      age_group: null,
      ear_notch_done: false,
      landmark: 'Behind Bus Depot',
      maps_url: null,
      guardian_phone: '+91-99000-22222',
      area: { id: 2, name: 'Zone Beta', color_hex: '#D97706', ward: 'W2' },
    },
  ],
  page: 1,
  per_page: 20,
  total: 25,
};

describe('P4 DogsListView & URL Sync', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    setLocale('en');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('cleanDogQueryParams strips empty, null, and undefined params', () => {
    expect(
      cleanDogQueryParams({
        search: '  ZAL ',
        area_id: undefined,
        status: '',
        sex: null,
        page: 2,
      }),
    ).toEqual({ search: 'ZAL', page: 2 });
  });

  it('syncs filters to route.query and resets page to 1 when search or status changes', async () => {
    vi.useFakeTimers();
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    const dogsSpy = vi.spyOn(dogsApi, 'getDogs').mockResolvedValue(SAMPLE_DOGS);
    vi.spyOn(areasApi, 'getAreas').mockResolvedValue(SAMPLE_AREAS);

    const { wrapper, router } = await mountDogsList('/dogs?page=2');
    await flushPromises();

    expect(dogsSpy).toHaveBeenCalledWith(expect.objectContaining({ page: 2, per_page: 20 }));

    await wrapper.find('[data-testid="dogs-status-select"]').setValue('released');
    await flushPromises();
    expect(router.currentRoute.value.query).toEqual({ status: 'released' });

    await wrapper.find('[data-testid="dogs-search-input"]').setValue('ZAL');
    vi.advanceTimersByTime(250);
    await flushPromises();
    expect(router.currentRoute.value.query).toEqual({ status: 'released', search: 'ZAL' });

    wrapper.unmount();
  });

  it('Admin view renders guardian_phone, AreaChip, StatusBadge, safe Maps link, and pagination', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Clinic Lead', role: 'admin' });

    vi.spyOn(dogsApi, 'getDogs').mockResolvedValue(SAMPLE_DOGS);
    vi.spyOn(areasApi, 'getAreas').mockResolvedValue(SAMPLE_AREAS);

    const { wrapper } = await mountDogsList();
    await flushPromises();

    expect(wrapper.find('[data-testid="col-guardian-phone"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="cell-guardian-phone"]').text()).toContain('+91-99000-11111');
    expect(wrapper.find('[data-testid="card-guardian-phone"]').text()).toContain('+91-99000-11111');
    expect(wrapper.text()).toContain('ZAL-011');
    expect(wrapper.text()).toContain('Zone Alpha');
    expect(wrapper.text()).toContain('Released');
    expect(wrapper.text()).not.toContain('dogs.ageGroup.null');
    expect(wrapper.find('[data-testid="pagination-bar"]').text()).toContain('Showing 1–20 of 25');

    const mapsLink = wrapper.find('a[href="https://maps.google.com/?q=19.07,72.87"]');
    expect(mapsLink.exists()).toBe(true);
    expect(mapsLink.attributes('target')).toBe('_blank');
    expect(mapsLink.attributes('rel')).toBe('noopener noreferrer');
  });

  it('Volunteer view omits guardian_phone column and card field from DOM', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    vi.spyOn(dogsApi, 'getDogs').mockResolvedValue(SAMPLE_DOGS);
    vi.spyOn(areasApi, 'getAreas').mockResolvedValue(SAMPLE_AREAS);

    const { wrapper } = await mountDogsList();
    await flushPromises();

    expect(wrapper.find('[data-testid="col-guardian-phone"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="cell-guardian-phone"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="card-guardian-phone"]').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('Guardian Phone');
  });

  it('renders loading skeletons, filtered EmptyState with Clear Filters, and ErrorState with Retry', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    let resolveDogs;
    const pendingPromise = new Promise((resolve) => {
      resolveDogs = resolve;
    });
    vi.spyOn(dogsApi, 'getDogs').mockReturnValueOnce(pendingPromise);
    vi.spyOn(areasApi, 'getAreas').mockResolvedValue(SAMPLE_AREAS);

    const { wrapper } = await mountDogsList('/dogs?status=lost');
    expect(wrapper.find('[data-testid="dogs-loading"]').exists()).toBe(true);

    resolveDogs({ items: [], page: 1, per_page: 20, total: 0 });
    await flushPromises();

    const emptyEl = wrapper.find('[data-testid="dogs-empty"]');
    expect(emptyEl.exists()).toBe(true);
    expect(emptyEl.text()).toContain('Clear Filters');

    vi.restoreAllMocks();
    const failSpy = vi
      .spyOn(dogsApi, 'getDogs')
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(SAMPLE_DOGS);
    vi.spyOn(areasApi, 'getAreas').mockResolvedValue(SAMPLE_AREAS);

    const { wrapper: errWrapper } = await mountDogsList();
    await flushPromises();

    const errEl = errWrapper.find('[data-testid="dogs-error"]');
    expect(errEl.exists()).toBe(true);
    expect(errEl.attributes('role')).toBe('alert');

    await errEl.find('button').trigger('click');
    await flushPromises();
    expect(failSpy).toHaveBeenCalledTimes(2);
    expect(errWrapper.text()).toContain('ZAL-011');
  });
});
