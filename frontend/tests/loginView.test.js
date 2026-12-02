import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import * as authApi from '@/api/auth';
import { queryClient } from '@/api/queryClient';
import { i18n, setLocale } from '@/i18n';
import { registerRouterGuards } from '@/router/guards';
import { useAuthStore } from '@/stores/auth';
import { AppApiError } from '@/utils/errors';
import LoginView from '@/views/auth/LoginView.vue';
import TempLandingView from '@/views/TempLandingView.vue';

function buildTestRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/login', name: 'login', component: LoginView, meta: { requiresAuth: false, guestOnly: true } },
      { path: '/', name: 'dashboard', component: TempLandingView, meta: { requiresAuth: true } },
      { path: '/dogs/:id', name: 'dog', component: { template: '<div>Dog</div>' }, meta: { requiresAuth: true } },
    ],
  });
  registerRouterGuards(router);
  return router;
}

describe('LoginView & TempLandingView (P1)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    sessionStorage.clear();
    setLocale('en');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('logs in, stores session, redirects to safe ?redirect, and never leaks password', async () => {
    const router = buildTestRouter();
    await router.push('/login?redirect=/dogs/1');
    await router.isReady();

    const secretPw = 'TestOnlySecret!99';
    const loginSpy = vi.spyOn(authApi, 'login').mockResolvedValue({
      access_token: 'jwt-123',
      token_type: 'bearer',
      user: { id: 1, name: 'Test Staff', email: 'staff@ngo.org', role: 'volunteer', is_active: true },
    });
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    const wrapper = mount(LoginView, {
      global: { plugins: [router, i18n] },
    });

    await wrapper.find('#login-email').setValue('  staff@ngo.org  ');
    await wrapper.find('#login-password').setValue(secretPw);
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    await vi.waitFor(() => expect(loginSpy).toHaveBeenCalledTimes(1));
    await flushPromises();

    expect(loginSpy).toHaveBeenCalledWith({ email: 'staff@ngo.org', password: secretPw });
    expect(router.currentRoute.value.fullPath).toBe('/dogs/1');
    expect(wrapper.text()).not.toContain(secretPw);
    expect(JSON.stringify(localStorage)).not.toContain(secretPw);
    expect(JSON.stringify(sessionStorage)).not.toContain(secretPw);
    expect(consoleSpy).not.toHaveBeenCalled();
  });

  it('rejects unsafe redirect URLs and falls back to /', async () => {
    for (const unsafe of ['https://evil.com', '//evil.com', 'javascript:alert(1)', '/\\evil']) {
      setActivePinia(createPinia());
      localStorage.clear();
      const router = buildTestRouter();
      await router.push(`/login?redirect=${encodeURIComponent(unsafe)}`);
      await router.isReady();

      vi.spyOn(authApi, 'login').mockResolvedValue({
        access_token: 'jwt-123',
        token_type: 'bearer',
        user: { id: 1, name: 'Test Staff', email: 'staff@ngo.org', role: 'admin', is_active: true },
      });

      const wrapper = mount(LoginView, { global: { plugins: [router, i18n] } });
      await wrapper.find('#login-email').setValue('staff@ngo.org');
      await wrapper.find('#login-password').setValue('pass123');
      await wrapper.find('form').trigger('submit');
      await vi.waitFor(() => expect(router.currentRoute.value.fullPath).toBe('/'));
      wrapper.unmount();
      vi.restoreAllMocks();
    }
  });

  it('redirects already-authenticated users away from /login', async () => {
    const auth = useAuthStore();
    auth.setAuth('jwt-existing', { id: 1, name: 'Staff', role: 'admin' });
    const router = buildTestRouter();
    await router.push('/login?redirect=/dogs/5');
    await router.isReady();

    expect(router.currentRoute.value.fullPath).toBe('/dogs/5');
  });

  it('handles 401 and 403 inline, keeps email, clears password, and focuses password', async () => {
    const router = buildTestRouter();
    await router.push('/login');
    await router.isReady();

    const loginSpy = vi
      .spyOn(authApi, 'login')
      .mockRejectedValueOnce(new AppApiError({ status: 401, code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' }))
      .mockRejectedValueOnce(new AppApiError({ status: 403, code: 'ACCOUNT_INACTIVE', message: 'User account is inactive' }));

    const wrapper = mount(LoginView, {
      attachTo: document.body,
      global: { plugins: [router, i18n] },
    });

    await wrapper.find('#login-email').setValue('staff@ngo.org');
    await wrapper.find('#login-password').setValue('wrongpass');
    await wrapper.find('form').trigger('submit');
    await vi.waitFor(() => expect(wrapper.find('[role="alert"]').exists()).toBe(true));

    expect(wrapper.find('[role="alert"]').text()).toContain('Invalid email or password.');
    expect(wrapper.find('#login-email').element.value).toBe('staff@ngo.org');
    expect(wrapper.find('#login-password').element.value).toBe('');
    expect(document.activeElement).toBe(wrapper.find('#login-password').element);

    await wrapper.find('#login-password').setValue('somepass');
    await wrapper.find('form').trigger('submit');
    await vi.waitFor(() => expect(loginSpy).toHaveBeenCalledTimes(2));
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain('inactive');
    wrapper.unmount();
  });

  it('handles 429 countdown, disables submit until 0, and cleans up timer on unmount', async () => {
    vi.useFakeTimers();
    const router = buildTestRouter();
    await router.push('/login');
    await router.isReady();

    vi.spyOn(authApi, 'login').mockRejectedValue(
      new AppApiError({ status: 429, code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests', retryAfter: 3 })
    );

    const wrapper = mount(LoginView, { global: { plugins: [router, i18n] } });
    await wrapper.find('#login-email').setValue('fake@ngo.org');
    await wrapper.find('#login-password').setValue('bad');
    await wrapper.find('form').trigger('submit');
    await vi.waitFor(() => expect(wrapper.find('[role="alert"]').exists()).toBe(true));

    const submitBtn = wrapper.find('button[type="submit"]');
    expect(submitBtn.attributes('disabled')).toBeDefined();
    expect(wrapper.find('[role="alert"]').text()).toContain('3 seconds');

    await vi.advanceTimersByTimeAsync(3000);
    await flushPromises();

    expect(submitBtn.attributes('disabled')).toBeUndefined();
    wrapper.unmount();
  });

  it('toggles password visibility and EN/HI language', async () => {
    const router = buildTestRouter();
    await router.push('/login');
    await router.isReady();

    const wrapper = mount(LoginView, { global: { plugins: [router, i18n] } });
    const pwInput = wrapper.find('#login-password');
    expect(pwInput.attributes('type')).toBe('password');

    await wrapper.find('button[aria-label="Show password"]').trigger('click');
    expect(pwInput.attributes('type')).toBe('text');

    const hiBtn = wrapper.findAll('button').find((b) => b.text() === 'HI');
    await hiBtn.trigger('click');
    expect(wrapper.text()).toContain('साइन इन करें');
  });

  it('logs out from TempLandingView clearing auth store, drafts, and Vue Query cache', async () => {
    const auth = useAuthStore();
    auth.setAuth('jwt-abc', { id: 1, name: 'Test Admin', role: 'admin' });
    localStorage.setItem('pfa_draft_add_dog', '{"step":1}');
    const clearSpy = vi.spyOn(queryClient, 'clear');

    const router = buildTestRouter();
    await router.push('/');
    await router.isReady();

    const wrapper = mount(TempLandingView, { global: { plugins: [router, i18n] } });
    expect(wrapper.text()).toContain('Temporary page, replaced in P3a/P3b');
    expect(wrapper.text()).toContain('Test Admin');

    await wrapper.find('button').trigger('click');
    await flushPromises();

    expect(auth.token).toBeNull();
    expect(clearSpy).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('pfa_draft_add_dog')).toBeNull();
    expect(router.currentRoute.value.path).toBe('/login');
  });
});
