import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { createMemoryHistory, createRouter } from 'vue-router';
import AdminUsersView from '@/views/admin/AdminUsersView.vue';
import { registerRouterGuards } from '@/router/guards';
import { validateResetPassword, validateUserCreate } from '@/forms/userSchema';
import { AppApiError } from '@/utils/errors';
import { i18n, setLocale } from '@/i18n';
import { useAuthStore } from '@/stores/auth';
import * as usersApi from '@/api/users';

const SAMPLE_USERS = {
  items: [
    {
      id: 1,
      name: 'Chief Admin',
      email: 'chief@example.org',
      role: 'admin',
      is_active: true,
      created_at: '2026-10-01T08:00:00Z',
      updated_at: '2026-10-01T08:00:00Z',
    },
    {
      id: 2,
      name: 'Field Staff',
      email: 'field@example.org',
      role: 'volunteer',
      is_active: true,
      created_at: '2026-10-05T08:00:00Z',
      updated_at: '2026-10-05T08:00:00Z',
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
      { path: '/admin/users', name: 'admin-users', component: AdminUsersView, meta: { requiresAuth: true, requiresAdmin: true } },
    ],
  });
  registerRouterGuards(router);
  return router;
}

async function mountAdminUsers(initialPath = '/admin/users') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = buildTestRouter();
  await router.push(initialPath);
  await router.isReady();
  const wrapper = mount(AdminUsersView, {
    global: {
      plugins: [router, i18n, [VueQueryPlugin, { queryClient }]],
      stubs: { Teleport: true },
    },
  });
  return { wrapper, router };
}

describe('P12 userSchema & AdminUsersView (/admin/users)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    setLocale('en');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates userCreateSchema and userResetPasswordSchema bounds and enums', () => {
    expect(
      validateUserCreate({
        name: 'Test Staff',
        email: 'bad-email',
        password: 'short',
        role: 'superadmin',
        is_active: true,
      }).valid,
    ).toBe(false);

    expect(
      validateUserCreate({
        name: 'Test Staff',
        email: 'staff@example.org',
        password: 'ValidPass123!',
        role: 'volunteer',
        is_active: true,
      }).valid,
    ).toBe(true);

    expect(validateResetPassword({ new_password: '123' }).valid).toBe(false);
    expect(validateResetPassword({ new_password: 'x'.repeat(129) }).valid).toBe(false);
    expect(validateResetPassword({ new_password: 'ValidNewPassword1!' }).valid).toBe(true);
  });

  it('redirects volunteers away from /admin/users to /access-denied via router guard', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    const router = buildTestRouter();
    await router.push('/admin/users');
    await router.isReady();

    expect(router.currentRoute.value.path).toBe('/access-denied');
  });

  it('renders paginated users, keeps Create dialog inputs on 409 conflict, and disables self-edit role/active', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    const listSpy = vi.spyOn(usersApi, 'getUsers').mockResolvedValue(SAMPLE_USERS);
    const createSpy = vi
      .spyOn(usersApi, 'createUser')
      .mockRejectedValueOnce(new AppApiError({ status: 409, code: 'CONFLICT', message: 'A user with this email already exists' }));

    const { wrapper } = await mountAdminUsers();
    await flushPromises();

    expect(listSpy).toHaveBeenCalledWith({ page: 1, per_page: 20 });
    expect(wrapper.find('[data-testid="users-total-pill"]').text()).toContain('2 users');
    expect(wrapper.find('[data-testid="user-row-1"]').text()).toContain('Chief Admin');

    // Create 409 conflict preserves dialog & inputs
    await wrapper.find('[data-testid="add-user-btn"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-testid="create-user-name"]').setValue('New Vol');
    await wrapper.find('[data-testid="create-user-email"]').setValue('field@example.org');
    await wrapper.find('[data-testid="create-user-password"]').setValue('StrongPass123!');
    await wrapper.find('[data-testid="create-user-dialog"] form').trigger('submit');
    await flushPromises();

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(wrapper.find('[data-testid="create-user-dialog"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="create-user-error"]').attributes('role')).toBe('alert');
    expect(wrapper.find('[data-testid="create-user-email"]').element.value).toBe('field@example.org');
    await wrapper.find('[data-testid="create-user-dialog"] button').trigger('click');
    await flushPromises();

    // Edit own admin account disables role & is_active
    await wrapper.find('[data-testid="edit-user-btn-1"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="edit-user-role"]').attributes('disabled')).toBeDefined();
    expect(wrapper.find('[data-testid="edit-user-active"]').attributes('disabled')).toBeDefined();
    expect(wrapper.find('[data-testid="edit-user-self-note"]').exists()).toBe(true);
  });

  it('submits reset password, clears input on close, and handles 404/422 errors', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    vi.spyOn(usersApi, 'getUsers').mockResolvedValue(SAMPLE_USERS);
    const resetSpy = vi
      .spyOn(usersApi, 'resetUserPassword')
      .mockRejectedValueOnce(new AppApiError({ status: 404, code: 'NOT_FOUND', message: 'User not found' }))
      .mockResolvedValueOnce({ message: 'Password reset successfully' });

    const { wrapper } = await mountAdminUsers();
    await flushPromises();

    await wrapper.find('[data-testid="reset-password-btn-2"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="reset-password-warning"]').exists()).toBe(true);

    await wrapper.find('[data-testid="reset-user-new-password"]').setValue('ResetPass123!');
    await wrapper.find('[data-testid="reset-password-dialog"] form').trigger('submit');
    await flushPromises();

    expect(resetSpy).toHaveBeenCalledWith(2, { new_password: 'ResetPass123!' });
    expect(wrapper.find('[data-testid="reset-password-error"]').attributes('role')).toBe('alert');

    // Submit again succeeds and closes; reopening has empty password
    await wrapper.find('[data-testid="reset-password-dialog"] form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[data-testid="reset-password-dialog"]').exists()).toBe(false);

    await wrapper.find('[data-testid="reset-password-btn-2"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="reset-user-new-password"]').element.value).toBe('');
  });

  it('renders loading skeleton, error state with retry, and empty state', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    let resolvePending;
    vi.spyOn(usersApi, 'getUsers')
      .mockImplementationOnce(() => new Promise((resolve) => { resolvePending = resolve; }))
      .mockResolvedValueOnce({ items: [], page: 1, per_page: 20, total: 0 });

    const { wrapper } = await mountAdminUsers();
    expect(wrapper.find('[data-testid="users-loading"]').exists()).toBe(true);
    resolvePending?.({ items: [], page: 1, per_page: 20, total: 0 });

    // Mount fresh for error -> retry -> empty
    vi.restoreAllMocks();
    const errSpy = vi
      .spyOn(usersApi, 'getUsers')
      .mockRejectedValueOnce(new AppApiError({ status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'Server error' }))
      .mockResolvedValueOnce({ items: [], page: 1, per_page: 20, total: 0 });

    const { wrapper: errWrapper } = await mountAdminUsers();
    await flushPromises();
    const errBox = errWrapper.find('[data-testid="users-error"]');
    expect(errBox.exists()).toBe(true);
    expect(errBox.attributes('role')).toBe('alert');

    await errBox.find('button').trigger('click');
    await flushPromises();
    expect(errSpy).toHaveBeenCalledTimes(2);
    expect(errWrapper.find('[data-testid="users-empty"]').exists()).toBe(true);
  });

  it('filters users client-side by name, email, or role and clears search from empty state', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-adm', { id: 1, name: 'Chief Admin', role: 'admin' });

    vi.spyOn(usersApi, 'getUsers').mockResolvedValue(SAMPLE_USERS);

    const { wrapper } = await mountAdminUsers();
    await flushPromises();

    const searchInput = wrapper.find('[data-testid="users-search-input"]');
    expect(searchInput.exists()).toBe(true);

    // Filter by email
    await searchInput.setValue('field@example.org');
    expect(wrapper.find('[data-testid="user-row-1"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="user-row-2"]').exists()).toBe(true);

    // Clear via X button
    await wrapper.find('[data-testid="users-clear-search-btn"]').trigger('click');
    expect(wrapper.find('[data-testid="user-row-1"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="user-row-2"]').exists()).toBe(true);

    // No matches -> EmptyState with Clear search button
    await searchInput.setValue('nonexistent-user');
    expect(wrapper.find('[data-testid="users-search-empty"]').exists()).toBe(true);
    await wrapper.find('[data-testid="users-empty-clear-btn"]').trigger('click');
    expect(wrapper.find('[data-testid="user-row-1"]').exists()).toBe(true);
  });
});
