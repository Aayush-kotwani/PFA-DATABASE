import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { createMemoryHistory, createRouter } from 'vue-router';
import VaccinationsDueView from '@/views/vaccinations/VaccinationsDueView.vue';
import { i18n, setLocale } from '@/i18n';
import * as vaxApi from '@/api/vaccinations';

const SAMPLE_DUE_RESPONSE = {
  as_of: '2026-12-05',
  days: 30,
  overdue: [
    {
      id: 101,
      dog_id: 11,
      dog_code: 'CTR-0001',
      area_name: 'Central Zone - Ward 1',
      area_color_hex: '#0D9488',
      vaccine_name: 'Anti-Rabies',
      date_given: '2025-11-30',
      next_due_date: '2026-11-30',
      days_until_due: -5,
      given_by: 'Dr. Rao',
      case_id: null,
    },
  ],
  upcoming: [
    {
      id: 102,
      dog_id: 12,
      dog_code: 'CTR-0002',
      area_name: 'North Zone - Ward 2',
      area_color_hex: '#2563EB',
      vaccine_name: 'DHPPi',
      date_given: '2025-12-05',
      next_due_date: '2026-12-05',
      days_until_due: 0,
      given_by: 'Vet Clinic',
      case_id: 3,
    },
    {
      id: 103,
      dog_id: 13,
      dog_code: 'CTR-0003',
      area_name: 'North Zone - Ward 2',
      area_color_hex: '#2563EB',
      vaccine_name: 'Anti-Rabies',
      date_given: '2025-12-19',
      next_due_date: '2026-12-19',
      days_until_due: 14,
      given_by: null,
      case_id: null,
    },
  ],
};

function buildRouter(initialPath = '/vaccinations/due') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/vaccinations/due', component: VaccinationsDueView },
      { path: '/dogs/:id', component: { template: '<div />' } },
    ],
  });
  router.push(initialPath);
  return router;
}

async function mountDueView(initialPath = '/vaccinations/due') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
  const router = buildRouter(initialPath);
  await router.isReady();
  const wrapper = mount(VaccinationsDueView, {
    global: {
      plugins: [router, i18n, [VueQueryPlugin, { queryClient }]],
    },
  });
  return { wrapper, router, queryClient, invalidateSpy };
}

describe('P9 VaccinationsDueView (/vaccinations/due)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    setLocale('en');
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('fetches GET /api/vaccinations/due?days=30, renders counts, and syncs days window to route.query', async () => {
    const dueSpy = vi.spyOn(vaxApi, 'getDueVaccinations').mockResolvedValue(SAMPLE_DUE_RESPONSE);
    const { wrapper, router } = await mountDueView();
    await flushPromises();

    expect(dueSpy).toHaveBeenCalledWith(30);
    expect(wrapper.find('[data-testid="count-overdue"]').text()).toBe('1');
    expect(wrapper.find('[data-testid="count-upcoming"]').text()).toBe('2');
    expect(wrapper.find('[data-testid="due-as-of"]').text()).toContain('2026-12-05');

    await wrapper.find('[data-testid="days-btn-7"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query.days).toBe('7');
    expect(dueSpy).toHaveBeenCalledWith(7);

    await wrapper.find('[data-testid="days-btn-60"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query.days).toBe('60');
    expect(dueSpy).toHaveBeenCalledWith(60);
  });

  it('switches Overdue/Upcoming tabs with click & arrow keys and formats due pills and dog links', async () => {
    vi.spyOn(vaxApi, 'getDueVaccinations').mockResolvedValue(SAMPLE_DUE_RESPONSE);
    const { wrapper, router } = await mountDueView();
    await flushPromises();

    expect(wrapper.text()).toContain('CTR-0001');
    expect(wrapper.text()).toContain('5d overdue');
    expect(wrapper.find('a[href="/dogs/11?tab=vaccinations"]').exists()).toBe(true);

    // Keyboard ArrowRight switches to Upcoming tab
    await wrapper.find('[data-testid="tab-overdue"]').trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();

    expect(router.currentRoute.value.query.tab).toBe('upcoming');
    expect(wrapper.find('[data-testid="tab-upcoming"]').attributes('aria-selected')).toBe('true');
    expect(wrapper.text()).toContain('CTR-0002');
    expect(wrapper.text()).toContain('Due today');
    expect(wrapper.text()).toContain('In 14d');

    // Keyboard ArrowLeft switches back to Overdue
    await wrapper.find('[data-testid="tab-upcoming"]').trigger('keydown', { key: 'ArrowLeft' });
    await flushPromises();
    expect(wrapper.find('[data-testid="tab-overdue"]').attributes('aria-selected')).toBe('true');
  });

  it('opens pre-filled VaccinationFormDialog on Record Dose, submits, invalidates queries, and keeps dialog open on error', async () => {
    vi.spyOn(vaxApi, 'getDueVaccinations').mockResolvedValue(SAMPLE_DUE_RESPONSE);
    const createSpy = vi
      .spyOn(vaxApi, 'createVaccination')
      .mockRejectedValueOnce({ status: 422, message: 'Validation failed: next_due_date invalid' })
      .mockResolvedValueOnce({ id: 201, dog_id: 11, vaccine_name: 'Anti-Rabies' });

    const { wrapper, invalidateSpy } = await mountDueView();
    await flushPromises();

    await wrapper.find('[data-testid="record-dose-btn-101"]').trigger('click');
    await flushPromises();

    const nameInput = document.body.querySelector('#vax-name');
    expect(nameInput).toBeTruthy();
    expect(nameInput.value).toBe('Anti-Rabies');

    // Submit failing request -> error role="alert" shown, dialog stays open
    const form = document.body.querySelector('[data-testid="vaccination-form-dialog"] form');
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await flushPromises();

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(createSpy.mock.calls[0][0]).toBe(11);
    const alertEl = document.body.querySelector('[data-testid="vaccination-form-dialog"] [role="alert"]');
    expect(alertEl?.textContent).toContain('Validation failed');
    expect(document.body.querySelector('[data-testid="vaccination-form-dialog"]')).toBeTruthy();

    // Retry submit -> succeeds, closes dialog, invalidates queries
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await flushPromises();

    expect(createSpy).toHaveBeenCalledTimes(2);
    expect(document.body.querySelector('[data-testid="vaccination-form-dialog"]')).toBeNull();
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['vaccinations-due'] });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['dog-vaccinations', 11] });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['dashboard'] });
  });

  it('renders loading skeleton, empty state, and ErrorState with Retry on failure', async () => {
    // Loading state with pending promise
    let resolvePending;
    vi.spyOn(vaxApi, 'getDueVaccinations').mockImplementationOnce(
      () => new Promise((resolve) => { resolvePending = resolve; }),
    );
    const { wrapper: loadWrapper } = await mountDueView();
    expect(loadWrapper.find('[data-testid="due-loading"]').exists()).toBe(true);
    resolvePending({ as_of: '2026-12-05', days: 30, overdue: [], upcoming: [] });
    await flushPromises();
    expect(loadWrapper.find('[data-testid="due-empty"]').exists()).toBe(true);

    // Error state + Retry
    vi.restoreAllMocks();
    const retrySpy = vi
      .spyOn(vaxApi, 'getDueVaccinations')
      .mockRejectedValueOnce({ status: 500, message: 'Server unavailable' })
      .mockResolvedValueOnce(SAMPLE_DUE_RESPONSE);

    const { wrapper: errWrapper } = await mountDueView();
    await flushPromises();

    const errBox = errWrapper.find('[data-testid="due-error"]');
    expect(errBox.exists()).toBe(true);
    expect(errBox.attributes('role')).toBe('alert');
    expect(errBox.text()).toContain('Server unavailable');

    await errBox.find('button').trigger('click');
    await flushPromises();
    expect(retrySpy).toHaveBeenCalledTimes(2);
    expect(errWrapper.text()).toContain('CTR-0001');
  });
});
