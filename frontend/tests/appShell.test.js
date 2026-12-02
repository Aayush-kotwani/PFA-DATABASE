import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { defineComponent } from 'vue';
import AppShell from '@/layouts/AppShell.vue';
import { useNetworkStatus } from '@/composables/useNetworkStatus';
import { i18n, setLocale } from '@/i18n';
import { registerRouterGuards } from '@/router/guards';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import { getUserInitials } from '@/utils/navConfig';

function buildRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/login', name: 'login', component: { template: '<div>Login</div>' }, meta: { requiresAuth: false, guestOnly: true } },
      {
        path: '/',
        component: AppShell,
        meta: { requiresAuth: true },
        children: [
          { path: '', name: 'dashboard', component: { template: '<div>Dashboard</div>' }, meta: { requiresAuth: true, titleKey: 'nav.dashboard' } },
          { path: 'dogs', name: 'dogs', component: { template: '<div>Dogs</div>' }, meta: { requiresAuth: true, titleKey: 'nav.dogs' } },
          { path: 'dogs/new', name: 'dog-create', component: { template: '<div>New Dog</div>' }, meta: { requiresAuth: true, titleKey: 'nav.addDog' } },
          { path: 'vaccinations/due', name: 'vaccinations-due', component: { template: '<div>Due</div>' }, meta: { requiresAuth: true, titleKey: 'nav.vaccinationsDue' } },
          { path: 'areas', name: 'areas', component: { template: '<div>Areas</div>' }, meta: { requiresAuth: true, titleKey: 'nav.areas' } },
          { path: 'profile', name: 'profile', component: { template: '<div>Profile</div>' }, meta: { requiresAuth: true, titleKey: 'nav.profile' } },
          { path: 'admin/users', name: 'admin-users', component: { template: '<div>Users</div>' }, meta: { requiresAuth: true, requiresAdmin: true, titleKey: 'nav.users' } },
          { path: 'admin/areas', name: 'admin-areas', component: { template: '<div>Area Setup</div>' }, meta: { requiresAuth: true, requiresAdmin: true, titleKey: 'nav.areaSetup' } },
          { path: 'admin/audit', name: 'admin-audit', component: { template: '<div>Audit</div>' }, meta: { requiresAuth: true, requiresAdmin: true, titleKey: 'nav.auditLog' } },
          { path: 'admin/reports', name: 'admin-reports', component: { template: '<div>Reports</div>' }, meta: { requiresAuth: true, requiresAdmin: true, titleKey: 'nav.reports' } },
        ],
      },
      { path: '/access-denied', name: 'access-denied', component: { template: '<div>Denied</div>' }, meta: { requiresAuth: true } },
    ],
  });
  registerRouterGuards(router);
  return router;
}

describe('P3a AppShell, NetworkStatus & UI Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    setLocale('en');
  });

  afterEach(() => {
    Object.defineProperty(window.navigator, 'onLine', { value: true, configurable: true });
  });

  it('useNetworkStatus tracks online/offline events and cleans up on unmount', () => {
    Object.defineProperty(window.navigator, 'onLine', { value: true, configurable: true });
    let netState;
    const Host = defineComponent({
      setup() {
        netState = useNetworkStatus();
        return {};
      },
      template: '<div />',
    });

    const wrapper = mount(Host);
    expect(netState.isOnline.value).toBe(true);

    window.dispatchEvent(new Event('offline'));
    expect(netState.isOnline.value).toBe(false);

    window.dispatchEvent(new Event('online'));
    expect(netState.isOnline.value).toBe(true);

    wrapper.unmount();
    window.dispatchEvent(new Event('offline'));
    expect(netState.isOnline.value).toBe(true);
  });

  it('uiStore persists and hydrates sidebarCollapsed', () => {
    const ui = useUiStore();
    expect(ui.sidebarCollapsed).toBe(false);

    ui.toggleSidebar();
    expect(ui.sidebarCollapsed).toBe(true);
    expect(localStorage.getItem('pfa_sidebar_collapsed')).toBe('1');

    setActivePinia(createPinia());
    const ui2 = useUiStore();
    ui2.hydrateAppearance();
    expect(ui2.sidebarCollapsed).toBe(true);
  });

  it('renders admin nav only for admin role in sidebar and mobile More drawer', async () => {
    const auth = useAuthStore();
    auth.setAuth('token-vol', { id: 10, name: 'Field Staff', role: 'volunteer' });

    const router = buildRouter();
    await router.push('/');
    await router.isReady();

    const wrapper = mount(AppShell, {
      global: { plugins: [router, i18n], stubs: { Teleport: true } },
    });

    expect(wrapper.find('[data-testid="sidebar-admin-group"]').exists()).toBe(false);
    await wrapper.find('[data-testid="mobile-more-btn"]').trigger('click');
    expect(wrapper.find('[data-testid="mobile-drawer-admin-group"]').exists()).toBe(false);
    await wrapper.find('[data-testid="mobile-more-close"]').trigger('click');

    auth.setAuth('token-adm', { id: 1, name: 'Clinic Coordinator', role: 'admin' });
    await wrapper.vm.$nextTick();

    expect(wrapper.find('[data-testid="sidebar-admin-group"]').exists()).toBe(true);
    await wrapper.find('[data-testid="mobile-more-btn"]').trigger('click');
    expect(wrapper.find('[data-testid="mobile-drawer-admin-group"]').exists()).toBe(true);
  });

  it('displays real user name/initials/role without colour presets and clears auth on Sign Out', async () => {
    const auth = useAuthStore();
    auth.setAuth('token-adm', { id: 1, name: 'Dr. Meera Rao', role: 'admin' });

    const router = buildRouter();
    await router.push('/');
    await router.isReady();

    const wrapper = mount(AppShell, {
      global: { plugins: [router, i18n], stubs: { Teleport: true } },
    });

    expect(getUserInitials('Dr. Meera Rao')).toBe('DR');
    expect(wrapper.find('[data-testid="user-menu-trigger"]').text()).toContain('Dr. Meera Rao');
    expect(wrapper.find('[data-testid="user-menu-trigger"]').text()).toContain('admin');

    await wrapper.find('[data-testid="user-menu-trigger"]').trigger('click');
    const dropdown = wrapper.find('[data-testid="user-menu-dropdown"]');
    expect(dropdown.exists()).toBe(true);
    expect(dropdown.text()).not.toMatch(/Forest|Teal|Ocean/i);

    await wrapper.find('[data-testid="desktop-sign-out-btn"]').trigger('click');
    await flushPromises();
    await router.isReady();

    expect(auth.isAuthenticated).toBe(false);
    expect(auth.token).toBeNull();
    expect(router.currentRoute.value.path).toBe('/login');
  });

  it('opens GlobalSearchModal on Ctrl+K', async () => {
    const auth = useAuthStore();
    auth.setAuth('token-vol', { id: 2, name: 'Field Staff', role: 'volunteer' });

    const router = buildRouter();
    await router.push('/');
    await router.isReady();

    const wrapper = mount(AppShell, {
      global: { plugins: [router, i18n], stubs: { Teleport: true } },
    });

    expect(wrapper.find('[data-testid="global-search-modal"]').exists()).toBe(false);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-testid="global-search-modal"]').exists()).toBe(true);
    wrapper.unmount();
  });
});
