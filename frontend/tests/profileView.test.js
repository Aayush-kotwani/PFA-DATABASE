import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { createMemoryHistory, createRouter } from 'vue-router';
import ProfileView from '@/views/profile/ProfileView.vue';
import { i18n, setLocale } from '@/i18n';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import * as authApi from '@/api/auth';

const SAMPLE_ME = {
  id: 7,
  name: 'Field Officer',
  email: 'officer@ngo.org',
  role: 'volunteer',
  is_active: true,
  created_at: '2026-09-15T10:00:00Z',
};

async function mountProfile() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/profile', component: ProfileView },
      { path: '/login', component: { template: '<div>Login</div>' } },
    ],
  });
  await router.push('/profile');
  await router.isReady();

  const wrapper = mount(ProfileView, {
    global: {
      plugins: [router, i18n, [VueQueryPlugin, { queryClient }]],
    },
  });
  return { wrapper, router };
}

describe('P11 ProfileView (/profile)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    setLocale('en');
    document.documentElement.dataset.theme = 'light';
    document.documentElement.dataset.preset = 'forest';
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('fetches GET /api/auth/me and renders profile details', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', SAMPLE_ME);
    const meSpy = vi.spyOn(authApi, 'getMe').mockResolvedValue(SAMPLE_ME);

    const { wrapper } = await mountProfile();
    await flushPromises();

    expect(meSpy).toHaveBeenCalledTimes(1);
    expect(wrapper.find('[data-testid="profile-name"]').text()).toBe('Field Officer');
    expect(wrapper.find('[data-testid="profile-email"]').text()).toContain('officer@ngo.org');
    expect(wrapper.find('[data-testid="profile-role-badge"]').text()).toContain('volunteer');
    expect(wrapper.find('[data-testid="profile-active-badge"]').text()).toContain('Active');
  });

  it('submits change-password without confirm_password, logs out and redirects to /login on 200', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', SAMPLE_ME);
    const logoutSpy = vi.spyOn(auth, 'logout');
    vi.spyOn(authApi, 'getMe').mockResolvedValue(SAMPLE_ME);
    const cpSpy = vi
      .spyOn(authApi, 'changePassword')
      .mockResolvedValue({ message: 'Password changed successfully' });

    const { wrapper, router } = await mountProfile();
    await flushPromises();

    await wrapper.find('[data-testid="cp-current-input"]').setValue('old-pass-123');
    await wrapper.find('[data-testid="cp-new-input"]').setValue('new-pass-456');
    await wrapper.find('[data-testid="cp-confirm-input"]').setValue('new-pass-456');
    await wrapper.find('[data-testid="change-password-card"] form').trigger('submit');
    await flushPromises();

    expect(cpSpy).toHaveBeenCalledWith({
      current_password: 'old-pass-123',
      new_password: 'new-pass-456',
    });
    expect(cpSpy.mock.calls[0][0]).not.toHaveProperty('confirm_password');
    expect(logoutSpy).toHaveBeenCalledTimes(1);
    expect(router.currentRoute.value.path).toBe('/login');
  });

  it('stays on /profile and displays role="alert" error on 401/400 without logging out', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', SAMPLE_ME);
    const logoutSpy = vi.spyOn(auth, 'logout');
    vi.spyOn(authApi, 'getMe').mockResolvedValue(SAMPLE_ME);
    vi.spyOn(authApi, 'changePassword').mockRejectedValueOnce({
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'Current password is incorrect',
    });

    const { wrapper, router } = await mountProfile();
    await flushPromises();

    await wrapper.find('[data-testid="cp-current-input"]').setValue('wrong-pass');
    await wrapper.find('[data-testid="cp-new-input"]').setValue('new-pass-456');
    await wrapper.find('[data-testid="cp-confirm-input"]').setValue('new-pass-456');
    await wrapper.find('[data-testid="change-password-card"] form').trigger('submit');
    await flushPromises();

    expect(logoutSpy).not.toHaveBeenCalled();
    expect(router.currentRoute.value.path).toBe('/profile');
    const errBox = wrapper.find('[data-testid="change-password-error"]');
    expect(errBox.attributes('role')).toBe('alert');
    expect(errBox.text()).toContain('Current password is incorrect');
  });

  it('shows 429 countdown, disables submit, and cleans up interval on unmount', async () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(globalThis, 'clearInterval');
    const auth = useAuthStore();
    auth.setAuth('tok-vol', SAMPLE_ME);
    vi.spyOn(authApi, 'getMe').mockResolvedValue(SAMPLE_ME);
    vi.spyOn(authApi, 'changePassword').mockRejectedValueOnce({
      status: 429,
      retryAfter: 5,
      message: 'Too many requests',
    });

    const { wrapper } = await mountProfile();
    await flushPromises();

    await wrapper.find('[data-testid="cp-current-input"]').setValue('old-pass-123');
    await wrapper.find('[data-testid="cp-new-input"]').setValue('new-pass-456');
    await wrapper.find('[data-testid="cp-confirm-input"]').setValue('new-pass-456');
    await wrapper.find('[data-testid="change-password-card"] form').trigger('submit');
    await flushPromises();

    const rateBox = wrapper.find('[data-testid="change-password-rate-limit"]');
    expect(rateBox.attributes('role')).toBe('alert');
    expect(rateBox.text()).toContain('5');
    expect(wrapper.find('[data-testid="cp-submit-btn"]').attributes('disabled')).toBeDefined();

    await vi.advanceTimersByTimeAsync(2000);
    expect(rateBox.text()).toContain('3');

    wrapper.unmount();
    expect(clearSpy).toHaveBeenCalled();
  });

  it('updates data-preset and data-theme on html and persists in ui store & localStorage', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-vol', SAMPLE_ME);
    vi.spyOn(authApi, 'getMe').mockResolvedValue(SAMPLE_ME);
    const uiStore = useUiStore();

    const { wrapper } = await mountProfile();
    await flushPromises();

    await wrapper.find('[data-testid="preset-btn-ocean"]').trigger('click');
    expect(uiStore.preset).toBe('ocean');
    expect(document.documentElement.dataset.preset).toBe('ocean');
    expect(localStorage.getItem('pfa_preset')).toBe('ocean');

    await wrapper.find('[data-testid="theme-btn-dark"]').trigger('click');
    expect(uiStore.theme).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('pfa_theme')).toBe('dark');
  });
});
