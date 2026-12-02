import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import GlobalSearchModal from '@/components/layout/GlobalSearchModal.vue';
import { i18n, setLocale } from '@/i18n';
import * as dogsApi from '@/api/dogs';

function buildRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/dogs/:id', component: { template: '<div />' } },
    ],
  });
}

describe('P3a GlobalSearchModal', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.useFakeTimers();
    setLocale('en');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('debounces GET /api/dogs by 250ms, renders results safely without guardian_phone, and navigates on click', async () => {
    const searchSpy = vi.spyOn(dogsApi, 'searchDogs').mockResolvedValue({
      items: [
        {
          id: 42,
          dog_code: 'PFA-TST-042',
          status: 'recovering',
          guardian_name: 'Kiran',
          guardian_phone: '+919999999999',
          landmark: 'Near Gate 2',
          area: { id: 1, name: 'Zone Alpha', color_hex: '#124E3F', ward: 'W1' },
        },
      ],
      page: 1,
      per_page: 8,
      total: 1,
    });

    const router = buildRouter();
    await router.push('/');
    await router.isReady();

    const wrapper = mount(GlobalSearchModal, {
      props: { open: true },
      global: { plugins: [router, i18n], stubs: { Teleport: true } },
    });

    expect(wrapper.find('[data-testid="global-search-prompt"]').exists()).toBe(true);

    const input = wrapper.find('[data-testid="global-search-input"]');
    await input.setValue('PFA');
    expect(searchSpy).not.toHaveBeenCalled();

    vi.advanceTimersByTime(250);
    await flushPromises();

    expect(searchSpy).toHaveBeenCalledWith({ search: 'PFA', per_page: 8 });
    const results = wrapper.find('[data-testid="global-search-results"]');
    expect(results.exists()).toBe(true);
    expect(results.text()).toContain('PFA-TST-042');
    expect(results.text()).toContain('Kiran');
    expect(results.text()).not.toContain('+919999999999');

    await results.find('button').trigger('click');
    await flushPromises();
    expect(wrapper.emitted('close')).toBeTruthy();
    expect(router.currentRoute.value.path).toBe('/dogs/42');
  });

  it('shows EmptyState when no dogs match and ErrorState with role="alert" + retry on failure', async () => {
    const searchSpy = vi
      .spyOn(dogsApi, 'searchDogs')
      .mockResolvedValueOnce({ items: [], page: 1, per_page: 8, total: 0 })
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce({ items: [], page: 1, per_page: 8, total: 0 });

    const router = buildRouter();
    await router.push('/');
    await router.isReady();

    const wrapper = mount(GlobalSearchModal, {
      props: { open: true },
      global: { plugins: [router, i18n], stubs: { Teleport: true } },
    });

    const input = wrapper.find('[data-testid="global-search-input"]');
    await input.setValue('NONE');
    vi.advanceTimersByTime(250);
    await flushPromises();

    expect(wrapper.find('[data-testid="global-search-empty"]').exists()).toBe(true);

    await input.setValue('FAIL');
    vi.advanceTimersByTime(250);
    await flushPromises();

    const errorEl = wrapper.find('[data-testid="global-search-error"]');
    expect(errorEl.exists()).toBe(true);
    expect(errorEl.attributes('role')).toBe('alert');

    await errorEl.find('button').trigger('click');
    await flushPromises();
    expect(searchSpy).toHaveBeenCalledTimes(3);
  });

  it('closes on Escape key', async () => {
    const router = buildRouter();
    await router.push('/');
    await router.isReady();

    const wrapper = mount(GlobalSearchModal, {
      props: { open: false },
      global: { plugins: [router, i18n], stubs: { Teleport: true } },
    });

    await wrapper.setProps({ open: true });
    await wrapper.vm.$nextTick();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(wrapper.emitted('close')).toBeTruthy();
    wrapper.unmount();
  });
});
