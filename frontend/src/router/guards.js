import { useAuthStore } from '@/stores/auth';
import { safeRedirect } from '@/utils/safeRedirect';

/**
 * Enforce authentication and admin-only route guards.
 */
export function registerRouterGuards(router) {
  router.beforeEach((to) => {
    const auth = useAuthStore();

    if (to.meta.requiresAuth && !auth.isAuthenticated) {
      return {
        path: '/login',
        query: { redirect: to.fullPath },
      };
    }

    if ((to.path === '/login' || to.meta.guestOnly) && auth.isAuthenticated) {
      const target = safeRedirect(to.query.redirect, '/');
      return target;
    }

    if (to.meta.requiresAdmin && auth.role !== 'admin') {
      return { path: '/access-denied' };
    }

    return true;
  });
}
