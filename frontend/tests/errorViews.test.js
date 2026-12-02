import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { createApiClient } from '@/api/client';
import ErrorState from '@/components/base/ErrorState.vue';
import { i18n, setLocale } from '@/i18n';
import { registerRouterGuards } from '@/router/guards';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import AccessDeniedView from '@/views/errors/AccessDeniedView.vue';
import NotFoundView from '@/views/errors/NotFoundView.vue';

function buildRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/login', name: 'login', component: { template: '<div>Login</div>' }, meta: { requiresAuth: false } },
      { path: '/', name: 'dashboard', component: { template: '<div>Home</div>' }, meta: { requiresAuth: true } },
      { path: '/profile', name: 'profile', component: { template: '<div>Profile</div>' }, meta: { requiresAuth: true } },
      { path: '/admin/users', name: 'admin-users', component: { template: '<div>Admin</div>' }, meta: { requiresAuth: true, requiresAdmin: true } },
      { path: '/access-denied', name: 'access-denied', component: AccessDeniedView, meta: { requiresAuth: true } },
      { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView, meta: { requiresAuth: false } },
    ],
  });
  registerRouterGuards(router);
  return router;
}

describe('P2 Error & Guard Views', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    setLocale('en');
  });

  it('NotFoundView renders conditional CTAs for logged-out vs logged-in and supports EN/HI', async () => {
    const router = buildRouter();
    await router.push('/missing-page');
    await router.isReady();

    const auth = useAuthStore();
    const wrapper = mount(NotFoundView, { global: { plugins: [router, i18n] } });

    expect(wrapper.text()).toContain('Page Not Found');
    expect(wrapper.text()).toContain('Go to Login Page');
    expect(wrapper.text()).not.toContain('Go to Dashboard');

    auth.setAuth('jwt-1', { id: 2, role: 'volunteer' });
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('Go to Dashboard');
    expect(wrapper.text()).toContain('Go Back');

    setLocale('hi');
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('पृष्ठ नहीं मिला');
  });

  it('AccessDeniedView shows current role from store/permissions and navigates to / and /profile', async () => {
    const auth = useAuthStore();
    auth.setAuth('jwt-vol', { id: 2, name: 'Vol', role: 'volunteer' });

    const router = buildRouter();
    const pushSpy = vi.spyOn(router, 'push');
    await router.push('/access-denied');
    await router.isReady();

    const wrapper = mount(AccessDeniedView, { global: { plugins: [router, i18n] } });
    expect(wrapper.find('[role="alert"]').text()).toContain('Access Denied');
    expect(wrapper.text()).toContain('volunteer');

    const buttons = wrapper.findAll('button');
    await buttons[0].trigger('click');
    expect(pushSpy).toHaveBeenCalledWith('/');

    await buttons[1].trigger('click');
    expect(pushSpy).toHaveBeenCalledWith('/profile');
  });

  it('ErrorState announces via role=alert, emits retry, and blocks double-clicks when loading', async () => {
    const wrapper = mount(ErrorState, {
      props: { retryable: true, loading: false },
      global: { plugins: [i18n] },
    });

    const alert = wrapper.find('[role="alert"]');
    expect(alert.exists()).toBe(true);
    expect(alert.text()).toContain('Something went wrong');
    expect(alert.text()).not.toContain('Traceback');

    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('retry')).toHaveLength(1);

    await wrapper.setProps({ loading: true });
    expect(wrapper.find('button').attributes('disabled')).toBeDefined();
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('retry')).toHaveLength(1);
  });

  it('guards admin routes for volunteer/unauthenticated and keeps 500/network/login errors safe', async () => {
    const auth = useAuthStore();
    const ui = useUiStore();
    const router = buildRouter();

    // 1. Unauthenticated -> /login?redirect=/admin/users
    await router.push('/admin/users');
    await router.isReady();
    expect(router.currentRoute.value.path).toBe('/login');
    expect(router.currentRoute.value.query.redirect).toBe('/admin/users');

    // 2. Volunteer -> /access-denied
    auth.setAuth('jwt-vol', { id: 2, role: 'volunteer' });
    await router.push('/admin/users');
    expect(router.currentRoute.value.path).toBe('/access-denied');

    // 3. 500 & network errors do NOT trigger 401 logout
    const logoutSpy = vi.spyOn(auth, 'logout');
    const client = createApiClient({ routerRef: router });
    const errHandler = client.interceptors.response.handlers[0].rejected;

    await expect(
      errHandler({ response: { status: 500, data: { error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } } } })
    ).rejects.toMatchObject({ status: 500, code: 'INTERNAL_ERROR' });

    await expect(errHandler({ message: 'Network Error' })).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });

    expect(logoutSpy).not.toHaveBeenCalled();
    expect(auth.token).toBe('jwt-vol');

    // 4. POST /api/auth/login 401/429 remains exempt from global toast & logout
    const toastCountBefore = ui.toasts.length;
    await expect(
      errHandler({
        config: { url: '/api/auth/login' },
        response: { status: 401, data: { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } } },
      })
    ).rejects.toMatchObject({ status: 401 });
    expect(ui.toasts).toHaveLength(toastCountBefore);
    expect(logoutSpy).not.toHaveBeenCalled();
  });
});
