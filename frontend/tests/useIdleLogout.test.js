import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { useIdleLogout } from '@/composables/useIdleLogout';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import { i18n, setLocale } from '@/i18n';

function createHost(timeoutMs = 10000, warningBeforeMs = 2000) {
  return defineComponent({
    setup() {
      useIdleLogout({ timeoutMs, warningBeforeMs });
      return {};
    },
    template: '<div />',
  });
}

describe('P16 useIdleLogout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setActivePinia(createPinia());
    localStorage.clear();
    setLocale('en');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows warning toast before expiry, resets on activity, logs out on expiry, and cleans up on unmount', async () => {
    const auth = useAuthStore();
    auth.setAuth('tok-1', { id: 1, name: 'Admin', role: 'admin' });
    const ui = useUiStore();

    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<div />' } },
        { path: '/login', component: { template: '<div />' } },
      ],
    });
    await router.push('/');
    await router.isReady();

    const wrapper = mount(createHost(10000, 2000), {
      global: { plugins: [router, i18n] },
    });

    // Advance 6s, then trigger activity -> timer resets
    await vi.advanceTimersByTimeAsync(6000);
    window.dispatchEvent(new Event('pointerdown'));
    await vi.advanceTimersByTimeAsync(3000);
    expect(ui.toasts.length).toBe(0);
    expect(auth.isAuthenticated).toBe(true);

    // Advance another 5s (total 8s since reset) -> warning toast fires
    await vi.advanceTimersByTimeAsync(5000);
    expect(ui.toasts.some((item) => item.message.includes('2 minutes'))).toBe(true);
    expect(auth.isAuthenticated).toBe(true);

    // Advance final 2s -> logout + redirect to /login
    await vi.advanceTimersByTimeAsync(2000);
    await flushPromises();
    expect(auth.isAuthenticated).toBe(false);
    expect(router.currentRoute.value.path).toBe('/login');
    expect(ui.toasts.some((item) => item.message.includes('Session closed due to inactivity'))).toBe(true);

    // Mount a second active instance and unmount before expiry to verify listener & timer cleanup
    auth.setAuth('tok-2', { id: 1, name: 'Admin', role: 'admin' });
    const wrapper2 = mount(createHost(10000, 2000), {
      global: { plugins: [router, i18n] },
    });
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    wrapper2.unmount();
    expect(removeSpy).toHaveBeenCalled();
    wrapper.unmount();
  });
});
