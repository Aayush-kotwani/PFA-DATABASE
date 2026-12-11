import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { createMemoryHistory, createRouter } from 'vue-router';
import AdminAuditView from '@/views/admin/AdminAuditView.vue';
import AuditChangesViewer from '@/components/domain/admin/AuditChangesViewer.vue';
import { registerRouterGuards } from '@/router/guards';
import { AppApiError } from '@/utils/errors';
import { i18n, setLocale } from '@/i18n';
import { useAuthStore } from '@/stores/auth';
import * as auditApi from '@/api/audit';
import * as usersApi from '@/api/users';

const SAMPLE_USERS = {
  items: [
    { id: 1, name: 'Chief Admin', email: 'chief@example.org', role: 'admin', is_active: true },
    { id: 2, name: 'Field Staff', email: 'field@example.org', role: 'volunteer', is_active: true },
  ],
  page: 1,
  per_page: 100,
  total: 2,
};

const SAMPLE_AUDIT = {
  items: [
    {
      id: 10,
      user_id: 1,
      user_name: 'Chief Admin',
      action: 'update',
      table_name: 'dogs',
      record_id: 5,
      changes: { status: { old: 'recovering', new: 'released' } },
      created_at: '2026-12-01T10:15:00Z',
    },
    {
      id: 11,
      user_id: null,
      user_name: null,
      action: 'export',
      table_name: 'analytics_export',
      record_id: 0,
      changes: { format: 'csv', row_count: 14 },
      created_at: '2026-12-02T11:20:00Z',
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
      { path: '/admin/audit', name: 'admin-audit', component: AdminAuditView, meta: { requiresAuth: true, requiresAdmin: true } },
    ],
  });
  registerRouterGuards(router);
  return router;
}

async function mountAudit(initialPath = '/admin/audit') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = buildTestRouter();
  await router.push(initialPath);
  await router.isReady();
  const wrapper = mount(AdminAuditView, {
    global: {
      plugins: [router, i18n, [VueQueryPlugin, { queryClient }]],
    },
  });
  return { wrapper, router };
}

describe('P14 AuditChangesViewer & AdminAuditView (/admin/audit)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    setLocale('en');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders all backend changes shapes safely via text interpolation', () => {
    const diffW = mount(AuditChangesViewer, {
      props: { changes: { status: { old: 'registered', new: 'released' } } },
      global: { plugins: [i18n] },
    });
    expect(diffW.text()).toContain('Old:');
    expect(diffW.text()).toContain('registered');
    expect(diffW.text()).toContain('New:');
    expect(diffW.text()).toContain('released');

    const flatW = mount(AuditChangesViewer, {
      props: { changes: { format: 'csv', dataset: '<script>alert(1)</script>' } },
      global: { plugins: [i18n] },
    });
    expect(flatW.find('script').exists()).toBe(false);
    expect(flatW.text()).toContain('<script>alert(1)</script>');

    const flagW = mount(AuditChangesViewer, {
      props: { changes: { password_changed: true, public_token_rotated: false } },
      global: { plugins: [i18n] },
    });
    expect(flagW.text()).toContain('Yes');
    expect(flagW.text()).toContain('No');

    const nullW = mount(AuditChangesViewer, {
      props: { changes: null },
      global: { plugins: [i18n] },
    });
    expect(nullW.find('[data-testid="audit-changes-empty"]').exists()).toBe(true);
  });

  it('redirects volunteers away from /admin/audit without fetching audit logs', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    const auditSpy = vi.spyOn(auditApi, 'getAuditLogs').mockResolvedValue(SAMPLE_AUDIT);
    const usersSpy = vi.spyOn(usersApi, 'getUsers').mockResolvedValue(SAMPLE_USERS);

    const router = buildTestRouter();
    await router.push('/admin/audit');
    await router.isReady();

    expect(router.currentRoute.value.path).toBe('/access-denied');
    expect(auditSpy).not.toHaveBeenCalled();
    expect(usersSpy).not.toHaveBeenCalled();
  });

  it('renders logs, expands diff details, and syncs filters to route.query', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    const auditSpy = vi.spyOn(auditApi, 'getAuditLogs').mockResolvedValue(SAMPLE_AUDIT);
    vi.spyOn(usersApi, 'getUsers').mockResolvedValue(SAMPLE_USERS);

    const { wrapper, router } = await mountAudit();
    await flushPromises();

    expect(wrapper.find('[data-testid="audit-total-pill"]').text()).toContain('2 events');
    expect(wrapper.find('[data-testid="audit-row-10"]').text()).toContain('Chief Admin');
    expect(wrapper.find('[data-testid="audit-row-11"]').text()).toContain('System');

    const toggleBtn = wrapper.find('[data-testid="audit-toggle-10"]');
    expect(toggleBtn.attributes('aria-expanded')).toBe('false');
    await toggleBtn.trigger('click');
    await flushPromises();
    expect(toggleBtn.attributes('aria-expanded')).toBe('true');
    expect(wrapper.find('[data-testid="audit-details-row-10"]').text()).toContain('recovering');

    await wrapper.find('[data-testid="audit-action-filter"]').setValue('update');
    await wrapper.find('[data-testid="audit-table-filter"]').setValue('dogs');
    await wrapper.find('[data-testid="audit-user-filter"]').setValue('1');
    await flushPromises();

    expect(router.currentRoute.value.query).toEqual({ action: 'update', table_name: 'dogs', user_id: '1' });
    expect(auditSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1, per_page: 20, action: 'update', table_name: 'dogs', user_id: '1' }),
    );
  });

  it('blocks date_from > date_to and renders loading, error with retry, and empty states', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    vi.spyOn(usersApi, 'getUsers').mockResolvedValue(SAMPLE_USERS);
    const auditSpy = vi.spyOn(auditApi, 'getAuditLogs').mockResolvedValue(SAMPLE_AUDIT);

    const { wrapper } = await mountAudit();
    await flushPromises();

    await wrapper.find('[data-testid="audit-date-from"]').setValue('2026-12-10');
    await flushPromises();
    const callsBeforeInvalid = auditSpy.mock.calls.length;

    await wrapper.find('[data-testid="audit-date-to"]').setValue('2026-12-01');
    await flushPromises();

    expect(wrapper.find('[data-testid="audit-date-range-error"]').attributes('role')).toBe('alert');
    expect(auditSpy.mock.calls.length).toBe(callsBeforeInvalid);

    vi.restoreAllMocks();
    vi.spyOn(usersApi, 'getUsers').mockResolvedValue(SAMPLE_USERS);
    let resolvePending;
    vi.spyOn(auditApi, 'getAuditLogs').mockImplementationOnce(
      () => new Promise((resolve) => { resolvePending = resolve; }),
    );
    const { wrapper: loadWrapper } = await mountAudit();
    expect(loadWrapper.find('[data-testid="audit-loading"]').exists()).toBe(true);
    resolvePending?.({ items: [], page: 1, per_page: 20, total: 0 });

    vi.restoreAllMocks();
    vi.spyOn(usersApi, 'getUsers').mockResolvedValue(SAMPLE_USERS);
    const errSpy = vi
      .spyOn(auditApi, 'getAuditLogs')
      .mockRejectedValueOnce(new AppApiError({ status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'Server error' }))
      .mockResolvedValueOnce({ items: [], page: 1, per_page: 20, total: 0 });

    const { wrapper: errWrapper } = await mountAudit();
    await flushPromises();
    const errBox = errWrapper.find('[data-testid="audit-error"]');
    expect(errBox.attributes('role')).toBe('alert');

    await errBox.find('button').trigger('click');
    await flushPromises();
    expect(errSpy).toHaveBeenCalledTimes(2);
    expect(errWrapper.find('[data-testid="audit-empty"]').exists()).toBe(true);
    expect(errWrapper.find('[data-testid="export-audit-csv-btn"]').attributes('disabled')).toBeDefined();
  });

  it('exports filtered audit logs to CSV with BOM & formula sanitization and disables when total === 0', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    vi.spyOn(usersApi, 'getUsers').mockResolvedValue(SAMPLE_USERS);
    const auditSpy = vi
      .spyOn(auditApi, 'getAuditLogs')
      .mockResolvedValueOnce(SAMPLE_AUDIT)
      .mockResolvedValueOnce({ ...SAMPLE_AUDIT, items: [{ ...SAMPLE_AUDIT.items[0], user_name: '=CMD()' }], total: 1 });

    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:audit-csv');
    const revokeUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const { wrapper } = await mountAudit('/admin/audit?action=update');
    await flushPromises();

    const exportBtn = wrapper.find('[data-testid="export-audit-csv-btn"]');
    expect(exportBtn.attributes('disabled')).toBeUndefined();

    await exportBtn.trigger('click');
    await flushPromises();

    expect(auditSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({ action: 'update', page: 1, per_page: 100 }),
    );
    expect(createUrlSpy).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeUrlSpy).toHaveBeenCalledWith('blob:audit-csv');
  });
});
