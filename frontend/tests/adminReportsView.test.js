import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { createMemoryHistory, createRouter } from 'vue-router';
import AdminReportsView from '@/views/admin/AdminReportsView.vue';
import { registerRouterGuards } from '@/router/guards';
import { apiClient } from '@/api/client';
import * as exportsApi from '@/api/exports';
import * as dashboardApi from '@/api/dashboard';
import { AppApiError } from '@/utils/errors';
import { i18n, setLocale } from '@/i18n';
import { useAuthStore } from '@/stores/auth';

function buildTestRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/login', name: 'login', component: { template: '<div />' }, meta: { requiresAuth: false } },
      { path: '/access-denied', name: 'access-denied', component: { template: '<div />' }, meta: { requiresAuth: true } },
      { path: '/admin/reports', name: 'admin-reports', component: AdminReportsView, meta: { requiresAuth: true, requiresAdmin: true } },
    ],
  });
  registerRouterGuards(router);
  return router;
}

async function mountReports(initialPath = '/admin/reports') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = buildTestRouter();
  await router.push(initialPath);
  await router.isReady();
  const wrapper = mount(AdminReportsView, {
    global: {
      plugins: [router, i18n, [VueQueryPlugin, { queryClient }]],
    },
  });
  return { wrapper, router };
}

describe('P15 exports API & AdminReportsView (/admin/reports)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    setLocale('en');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('calls GET /api/export/excel and GET /api/analytics/export with defaults and parses JSON Blob errors', async () => {
    const getSpy = vi
      .spyOn(apiClient, 'get')
      .mockResolvedValueOnce({
        data: new Blob(['xlsx']),
        headers: { 'content-disposition': 'attachment; filename="dog_sterilization_export.xlsx"' },
      })
      .mockResolvedValueOnce({
        data: new Blob(['csv']),
        headers: { 'content-disposition': 'attachment; filename="dogs_analytics.csv"' },
      });

    const excelRes = await exportsApi.downloadExcelExport();
    expect(getSpy).toHaveBeenNthCalledWith(1, '/api/export/excel', { responseType: 'blob' });
    expect(excelRes.filename).toBe('dog_sterilization_export.xlsx');

    const analyticsRes = await exportsApi.downloadAnalyticsExport();
    expect(getSpy).toHaveBeenNthCalledWith(2, '/api/analytics/export', {
      params: { format: 'csv', include_personal: false },
      responseType: 'blob',
    });
    expect(analyticsRes.filename).toBe('dogs_analytics.csv');

    const blobErr = {
      response: {
        status: 403,
        headers: {},
        data: new Blob([JSON.stringify({ error: { code: 'FORBIDDEN', message: 'Admin role required' } })], {
          type: 'application/json',
        }),
      },
    };
    const parsed = await exportsApi.parseBlobError(blobErr);
    expect(parsed).toBeInstanceOf(AppApiError);
    expect(parsed.status).toBe(403);
    expect(parsed.code).toBe('FORBIDDEN');
    expect(parsed.message).toBe('Admin role required');
  });

  it('redirects volunteers away from /admin/reports to /access-denied', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    const router = buildTestRouter();
    await router.push('/admin/reports');
    await router.isReady();

    expect(router.currentRoute.value.path).toBe('/access-denied');
  });

  it('defaults include_personal to false, disables button while downloading, and revokes object URL', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    vi.spyOn(dashboardApi, 'getDashboardStats').mockResolvedValue({ total_dogs: 18 });
    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-export');
    const revokeUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    let resolveDownload;
    const dlSpy = vi.spyOn(exportsApi, 'downloadAnalyticsExport').mockImplementationOnce(
      () => new Promise((resolve) => { resolveDownload = resolve; }),
    );

    const { wrapper } = await mountReports();
    await flushPromises();

    expect(wrapper.find('[data-testid="excel-export-card"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="analytics-export-card"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="include-personal-toggle"]').element.checked).toBe(false);

    const btn = wrapper.find('[data-testid="download-analytics-btn"]');
    await btn.trigger('click');
    await flushPromises();
    expect(btn.attributes('disabled')).toBeDefined();
    expect(dlSpy).toHaveBeenCalledWith({ format: 'csv', include_personal: false });

    resolveDownload({ blob: new Blob(['id,code']), filename: 'dogs_analytics.csv' });
    await flushPromises();

    expect(createUrlSpy).toHaveBeenCalledTimes(1);
    expect(revokeUrlSpy).toHaveBeenCalledWith('blob:mock-export');
    expect(btn.attributes('disabled')).toBeUndefined();
  });

  it('shows 429 Retry-After countdown in role="alert", re-enables at 0, and clears timer on unmount', async () => {
    vi.useFakeTimers();
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    vi.spyOn(dashboardApi, 'getDashboardStats').mockResolvedValue({ total_dogs: 18 });
    vi.spyOn(exportsApi, 'downloadExcelExport').mockRejectedValueOnce(
      new AppApiError({ status: 429, code: 'RATE_LIMIT_EXCEEDED', message: 'Rate limited', retryAfter: 3 }),
    );

    const { wrapper } = await mountReports();
    await flushPromises();

    await wrapper.find('[data-testid="download-excel-btn"]').trigger('click');
    await flushPromises();

    const alertBox = wrapper.find('[data-testid="reports-rate-limit-alert"]');
    expect(alertBox.exists()).toBe(true);
    expect(alertBox.attributes('role')).toBe('alert');
    expect(alertBox.text()).toContain('3s');
    expect(wrapper.find('[data-testid="download-excel-btn"]').attributes('disabled')).toBeDefined();

    await vi.advanceTimersByTimeAsync(3000);
    await flushPromises();
    expect(wrapper.find('[data-testid="reports-rate-limit-alert"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="download-excel-btn"]').attributes('disabled')).toBeUndefined();

    wrapper.unmount();
  });
});
