import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { createMemoryHistory, createRouter } from 'vue-router';
import DashboardView from '@/views/dashboard/DashboardView.vue';
import { computeMonthDelta, buildNeedsAttentionItems } from '@/utils/dashboardHelpers';
import { i18n, setLocale } from '@/i18n';
import { useAuthStore } from '@/stores/auth';
import * as dashboardApi from '@/api/dashboard';
import * as vaccinationsApi from '@/api/vaccinations';
import * as auditApi from '@/api/audit';

vi.mock('vue-chartjs', () => ({
  Bar: {
    name: 'Bar',
    props: ['data', 'options'],
    template: '<canvas data-testid="sterilization-bar-chart" />',
  },
}));

function buildRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/dogs', component: { template: '<div />' } },
      { path: '/dogs/new', component: { template: '<div />' } },
      { path: '/dogs/:id', component: { template: '<div />' } },
      { path: '/vaccinations/due', component: { template: '<div />' } },
    ],
  });
}

function mountDashboard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = buildRouter();
  return mount(DashboardView, {
    global: {
      plugins: [router, i18n, [VueQueryPlugin, { queryClient }]],
    },
  });
}

const SAMPLE_STATS = {
  total_dogs: 24,
  by_status: {
    registered: 4,
    picked_up: 2,
    in_surgery: 1,
    recovering: 5,
    released: 12,
    deceased: 0,
    lost: 0,
  },
  by_area: [
    { area_id: 1, area_name: 'Zone Alpha', short_code: 'ZAL', color_hex: '#0D9488', count: 14 },
    { area_id: 2, area_name: 'Zone Beta', short_code: 'ZBT', color_hex: '#D97706', count: 10 },
  ],
  sterilized_this_month: 6,
  sterilized_last_month: 4,
  monthly_sterilizations: [
    { month: '2026-07', label: 'Jul', count: 2 },
    { month: '2026-08', label: 'Aug', count: 3 },
    { month: '2026-09', label: 'Sep', count: 1 },
    { month: '2026-10', label: 'Oct', count: 5 },
    { month: '2026-11', label: 'Nov', count: 4 },
    { month: '2026-12', label: 'Dec', count: 6 },
  ],
  recovery_attention: [
    {
      dog_id: 9,
      dog_code: 'ZAL-009',
      area_id: 1,
      area_name: 'Zone Alpha',
      area_color_hex: '#0D9488',
      surgery_date: '2026-11-25',
      days_in_recovery: 7,
    },
  ],
  vaccinations_due: { overdue: 2, upcoming_30_days: 3 },
};

const SAMPLE_DUE = {
  as_of: '2026-12-02',
  days: 30,
  overdue: [
    {
      id: 71,
      dog_id: 12,
      dog_code: 'ZBT-012',
      area_name: 'Zone Beta',
      area_color_hex: '#D97706',
      vaccine_name: 'Anti-Rabies',
      date_given: '2025-11-20',
      next_due_date: '2026-11-20',
      days_until_due: -12,
    },
  ],
  upcoming: [],
};

const SAMPLE_AUDIT = {
  items: [
    {
      id: 100,
      action: 'create',
      table_name: 'dogs',
      record_id: 12,
      user_id: 1,
      user_name: 'Clinic Lead',
      created_at: '2026-12-02T10:00:00Z',
    },
  ],
  page: 1,
  per_page: 5,
  total: 1,
};

describe('P3b Dashboard Helpers & DashboardView', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    setLocale('en');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('computeMonthDelta handles zero previous month without NaN or Infinity', () => {
    expect(computeMonthDelta(5, 0)).toEqual({ diff: 5, percent: null, direction: 'up' });
    expect(computeMonthDelta(0, 0)).toEqual({ diff: 0, percent: null, direction: 'flat' });
    expect(computeMonthDelta(6, 4)).toEqual({ diff: 2, percent: 50, direction: 'up' });
    expect(computeMonthDelta(2, 4)).toEqual({ diff: -2, percent: -50, direction: 'down' });
  });

  it('buildNeedsAttentionItems merges overdue vaccinations and recovery_attention sorted by urgency', () => {
    const merged = buildNeedsAttentionItems(SAMPLE_DUE.overdue, SAMPLE_STATS.recovery_attention);
    expect(merged).toHaveLength(2);
    expect(merged[0].dog_code).toBe('ZBT-012');
    expect(merged[0].kind).toBe('vaccination');
    expect(merged[0].days).toBe(12);
    expect(merged[1].dog_code).toBe('ZAL-009');
    expect(merged[1].kind).toBe('recovery');
    expect(merged[1].days).toBe(7);
  });

  it('Admin view calls stats, due vaccinations, and audit logs and renders Recent Activity without PII', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Dr. Meera', role: 'admin' });

    const statsSpy = vi.spyOn(dashboardApi, 'getDashboardStats').mockResolvedValue(SAMPLE_STATS);
    const dueSpy = vi.spyOn(vaccinationsApi, 'getDueVaccinations').mockResolvedValue(SAMPLE_DUE);
    const auditSpy = vi.spyOn(auditApi, 'getRecentAuditLogs').mockResolvedValue(SAMPLE_AUDIT);

    const wrapper = mountDashboard();
    await flushPromises();

    expect(statsSpy).toHaveBeenCalledTimes(1);
    expect(dueSpy).toHaveBeenCalledWith(30);
    expect(auditSpy).toHaveBeenCalledWith(5);

    expect(wrapper.find('[data-testid="kpi-total-dogs"]').text()).toContain('24');
    expect(wrapper.find('[data-testid="kpi-sterilized-month"]').text()).toContain('6');
    expect(wrapper.find('[data-testid="kpi-in-recovery"]').text()).toContain('5');
    expect(wrapper.find('[data-testid="kpi-vaccinations-due"]').text()).toContain('5');
    expect(wrapper.find('[data-testid="sterilization-bar-chart"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="sterilization-kde-svg"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="sterilization-kde-path"]').attributes('d')).toContain('M ');
    expect(wrapper.findAll('[data-testid="area-bar-fill"]')).toHaveLength(2);
    expect(wrapper.find('[data-testid="needs-attention-card"]').text()).toContain('ZBT-012');
    expect(wrapper.find('[data-testid="needs-attention-card"]').text()).toContain('ZAL-009');

    const activity = wrapper.find('[data-testid="recent-activity-card"]');
    expect(activity.exists()).toBe(true);
    expect(activity.text()).toContain('Clinic Lead');
    expect(wrapper.text()).not.toContain('guardian_phone');
  });

  it('Volunteer view never calls /api/audit-logs and omits Recent Activity from DOM', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    vi.spyOn(dashboardApi, 'getDashboardStats').mockResolvedValue(SAMPLE_STATS);
    vi.spyOn(vaccinationsApi, 'getDueVaccinations').mockResolvedValue(SAMPLE_DUE);
    const auditSpy = vi.spyOn(auditApi, 'getRecentAuditLogs').mockResolvedValue(SAMPLE_AUDIT);

    const wrapper = mountDashboard();
    await flushPromises();

    expect(auditSpy).not.toHaveBeenCalled();
    expect(wrapper.find('[data-testid="recent-activity-card"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="needs-attention-card"]').exists()).toBe(true);
  });

  it('renders loading skeletons, empty states, and ErrorState with working Retry', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    let resolveStats;
    const pendingPromise = new Promise((resolve) => {
      resolveStats = resolve;
    });
    vi.spyOn(dashboardApi, 'getDashboardStats').mockReturnValueOnce(pendingPromise);
    vi.spyOn(vaccinationsApi, 'getDueVaccinations').mockResolvedValue({
      as_of: '2026-12-02',
      days: 30,
      overdue: [],
      upcoming: [],
    });

    const wrapper = mountDashboard();
    expect(wrapper.find('[data-testid="dashboard-loading"]').exists()).toBe(true);

    resolveStats({
      total_dogs: 0,
      by_status: { recovering: 0 },
      by_area: [],
      sterilized_this_month: 0,
      sterilized_last_month: 0,
      monthly_sterilizations: [{ month: '2026-12', label: 'Dec', count: 0 }],
      recovery_attention: [],
      vaccinations_due: { overdue: 0, upcoming_30_days: 0 },
    });
    await flushPromises();

    expect(wrapper.find('[data-testid="dashboard-loading"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="sterilization-bar-chart"]').exists()).toBe(false);
    expect(wrapper.text()).toContain('All caught up');

    // Now test error + retry
    vi.restoreAllMocks();
    const failSpy = vi
      .spyOn(dashboardApi, 'getDashboardStats')
      .mockRejectedValueOnce(new Error('Server unavailable'))
      .mockResolvedValueOnce(SAMPLE_STATS);
    vi.spyOn(vaccinationsApi, 'getDueVaccinations').mockResolvedValue(SAMPLE_DUE);

    const errWrapper = mountDashboard();
    await flushPromises();

    const errBox = errWrapper.find('[data-testid="dashboard-error"]');
    expect(errBox.exists()).toBe(true);
    expect(errBox.attributes('role')).toBe('alert');

    await errBox.find('button').trigger('click');
    await flushPromises();
    expect(failSpy).toHaveBeenCalledTimes(2);
    expect(errWrapper.find('[data-testid="kpi-total-dogs"]').text()).toContain('24');
  });
});
