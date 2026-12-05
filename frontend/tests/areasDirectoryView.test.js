import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { createMemoryHistory, createRouter } from 'vue-router';
import AreasDirectoryView from '@/views/areas/AreasDirectoryView.vue';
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
      last_dog_number: 42,
      is_active: true,
      created_at: '2026-10-01T08:00:00Z',
      updated_at: '2026-10-01T08:00:00Z',
    },
    {
      id: 2,
      name: 'South Park',
      short_code: 'SPK',
      ward_no: 'Ward 7',
      color_name: 'Cobalt',
      color_hex: '#2563EB',
      landmark: null,
      animal_lover_name: null,
      animal_lover_phone: null,
      last_dog_number: 9,
      is_active: false,
      created_at: '2026-10-02T08:00:00Z',
      updated_at: '2026-10-02T08:00:00Z',
    },
  ],
  page: 1,
  per_page: 100,
  total: 2,
};

async function mountAreas(initialPath = '/areas') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/areas', component: AreasDirectoryView },
      { path: '/admin/areas', component: { template: '<div />' } },
      { path: '/dogs', component: { template: '<div />' } },
    ],
  });
  await router.push(initialPath);
  await router.isReady();
  const wrapper = mount(AreasDirectoryView, {
    global: {
      plugins: [router, i18n, [VueQueryPlugin, { queryClient }]],
    },
  });
  return { wrapper, router };
}

describe('P10 AreasDirectoryView (/areas)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    setLocale('en');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders areas with colour dot, Dogs Coded label, and Manage Areas button for admin', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Admin User', role: 'admin' });

    const spy = vi.spyOn(areasApi, 'getAreas').mockResolvedValue(SAMPLE_AREAS);
    const { wrapper } = await mountAreas();
    await flushPromises();

    expect(spy).toHaveBeenCalledWith({ page: 1, per_page: 100 });
    expect(wrapper.find('[data-testid="areas-total-pill"]').text()).toContain('2 areas');
    expect(wrapper.find('[data-testid="manage-areas-btn"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="manage-areas-btn"]').attributes('href')).toBe('/admin/areas');

    const card1 = wrapper.find('[data-testid="area-card-1"]');
    expect(card1.exists()).toBe(true);
    expect(card1.text()).toContain('North Sector');
    expect(card1.text()).toContain('NRT');
    expect(card1.text()).toContain('Dogs Coded');
    expect(card1.text()).toContain('42');
    expect(card1.text()).toContain('Meera Nair');
    expect(card1.find('[data-testid="area-color-dot"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="area-view-dogs-1"]').attributes('href')).toContain('/dogs?area_id=1');
  });

  it('omits Manage Areas button for volunteer while rendering read-only cards', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    vi.spyOn(areasApi, 'getAreas').mockResolvedValue(SAMPLE_AREAS);
    const { wrapper } = await mountAreas();
    await flushPromises();

    expect(wrapper.find('[data-testid="manage-areas-btn"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="area-card-1"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="area-card-2"]').exists()).toBe(true);
  });

  it('filters by active status via API, searches locally, and toggles table view', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    const spy = vi.spyOn(areasApi, 'getAreas').mockResolvedValue(SAMPLE_AREAS);
    const { wrapper, router } = await mountAreas();
    await flushPromises();

    await wrapper.find('[data-testid="area-filter-active"]').trigger('click');
    await flushPromises();
    expect(spy).toHaveBeenLastCalledWith({ page: 1, per_page: 100, is_active: true });
    expect(router.currentRoute.value.query.is_active).toBe('true');

    await wrapper.find('[data-testid="areas-search-input"]').setValue('South');
    await flushPromises();
    expect(wrapper.find('[data-testid="area-card-1"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="area-card-2"]').exists()).toBe(true);

    await wrapper.find('[data-testid="view-table-btn"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="areas-table-wrap"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="area-row-2"]').text()).toContain('South Park');
  });

  it('renders ErrorState with role="alert" and Retry on failure, and EmptyState when empty', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    const spy = vi
      .spyOn(areasApi, 'getAreas')
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ items: [], page: 1, per_page: 100, total: 0 });

    const { wrapper } = await mountAreas();
    await flushPromises();

    const errBox = wrapper.find('[data-testid="areas-error"]');
    expect(errBox.exists()).toBe(true);
    expect(errBox.attributes('role')).toBe('alert');

    await errBox.find('button').trigger('click');
    await flushPromises();
    expect(spy).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[data-testid="areas-empty"]').exists()).toBe(true);
  });
});
