import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { queryClient } from '@/api/queryClient';
import { usePermissions } from '@/composables/usePermissions';
import { registerRouterGuards } from '@/router/guards';
import { useAuthStore } from '@/stores/auth';

describe('usePermissions & authStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
  });

  it('grants full permissions to admin and restricts volunteer', () => {
    const auth = useAuthStore();
    const perms = usePermissions();

    expect(perms.isAdmin.value).toBe(false);
    expect(perms.canViewGuardianPhone.value).toBe(false);

    auth.setAuth('tok-vol', { id: 2, role: 'volunteer' });
    expect(perms.isVolunteer.value).toBe(true);
    expect(perms.isAdmin.value).toBe(false);
    expect(perms.canViewGuardianPhone.value).toBe(false);
    expect(perms.canDeleteRecord.value).toBe(false);
    expect(perms.canManageUsers.value).toBe(false);

    auth.setAuth('tok-adm', { id: 1, role: 'admin' });
    expect(perms.isAdmin.value).toBe(true);
    expect(perms.canViewGuardianPhone.value).toBe(true);
    expect(perms.canEditGuardianPhone.value).toBe(true);
    expect(perms.canDeleteRecord.value).toBe(true);
    expect(perms.canManageUsers.value).toBe(true);
    expect(perms.canExportData.value).toBe(true);
  });

  it('clears token, user, drafts, and Vue Query cache on logout', () => {
    const auth = useAuthStore();
    const clearSpy = vi.spyOn(queryClient, 'clear');

    auth.setAuth('tok-123', { id: 1, role: 'admin' });
    localStorage.setItem('pfa_draft_add_dog', JSON.stringify({ step: 2 }));

    auth.logout();

    expect(auth.token).toBeNull();
    expect(auth.user).toBeNull();
    expect(auth.isAuthenticated).toBe(false);
    expect(localStorage.getItem('pfa_access_token')).toBeNull();
    expect(localStorage.getItem('pfa_user')).toBeNull();
    expect(localStorage.getItem('pfa_draft_add_dog')).toBeNull();
    expect(clearSpy).toHaveBeenCalledTimes(1);
  });

  it('allows requiresAuth route after auth.hydrate() with stored token', () => {
    localStorage.setItem('pfa_access_token', 'persisted-jwt');
    localStorage.setItem('pfa_user', JSON.stringify({ id: 2, role: 'volunteer' }));

    const auth = useAuthStore();
    auth.hydrate();

    let guardFn = null;
    registerRouterGuards({
      beforeEach(fn) {
        guardFn = fn;
      },
    });

    const result = guardFn({
      path: '/dogs/12',
      fullPath: '/dogs/12',
      meta: { requiresAuth: true },
      query: {},
    });
    expect(result).toBe(true);
  });
});
