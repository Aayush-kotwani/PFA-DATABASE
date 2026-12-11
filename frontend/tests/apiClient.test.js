import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { createApiClient } from '@/api/client';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';

describe('Axios API client interceptors', () => {
  let routerMock;
  let client;

  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    routerMock = {
      currentRoute: { value: { fullPath: '/dogs/12?tab=cases' } },
      replace: vi.fn(),
    };
    client = createApiClient({ routerRef: routerMock });
  });

  it('attaches Authorization Bearer header when token is present', async () => {
    const auth = useAuthStore();
    auth.setAuth('secret-jwt-token', { id: 1, role: 'admin' });

    const reqHandler = client.interceptors.request.handlers[0].fulfilled;
    const cfg = await reqHandler({ headers: {} });
    expect(cfg.headers.Authorization).toBe('Bearer secret-jwt-token');
  });

  it('handles 401 by clearing auth, adding toast, and redirecting with ?redirect=', async () => {
    const auth = useAuthStore();
    const ui = useUiStore();
    auth.setAuth('expired-token', { id: 1, role: 'volunteer' });
    const logoutSpy = vi.spyOn(auth, 'logout');

    const errHandler = client.interceptors.response.handlers[0].rejected;
    await expect(
      errHandler({
        response: {
          status: 401,
          data: { error: { code: 'UNAUTHORIZED', message: 'Token has expired' } },
        },
      })
    ).rejects.toMatchObject({ status: 401, code: 'UNAUTHORIZED' });

    expect(logoutSpy).toHaveBeenCalledTimes(1);
    expect(auth.token).toBeNull();
    expect(ui.toasts.some((t) => t.severity === 'error')).toBe(true);
    expect(routerMock.replace).toHaveBeenCalledWith({
      path: '/login',
      query: { redirect: '/dogs/12?tab=cases' },
    });
  });

  it('handles 403, 429 (with Retry-After), 500, and network failure', async () => {
    const ui = useUiStore();
    const errHandler = client.interceptors.response.handlers[0].rejected;

    await expect(
      errHandler({ response: { status: 403, data: { error: { code: 'FORBIDDEN', message: 'Admins only' } } } })
    ).rejects.toMatchObject({ status: 403 });

    await expect(
      errHandler({
        response: {
          status: 429,
          headers: { 'retry-after': '45' },
          data: { error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests' } },
        },
      })
    ).rejects.toMatchObject({ status: 429, retryAfter: 45 });

    await expect(
      errHandler({ response: { status: 500, data: { error: { code: 'INTERNAL_ERROR', message: 'Boom' } } } })
    ).rejects.toMatchObject({ status: 500 });

    await expect(errHandler({ message: 'Network Error' })).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });

    expect(ui.toasts).toHaveLength(4);
    expect(ui.toasts[1].retryAfter).toBe(45);
  });

  it('does NOT clear session, redirect, or show global toast on 401/429 from /api/auth/login', async () => {
    const auth = useAuthStore();
    const ui = useUiStore();
    auth.setAuth('existing-token', { id: 1, role: 'admin' });
    const logoutSpy = vi.spyOn(auth, 'logout');

    const errHandler = client.interceptors.response.handlers[0].rejected;

    await expect(
      errHandler({
        config: { url: '/api/auth/login' },
        response: {
          status: 401,
          data: { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } },
        },
      })
    ).rejects.toMatchObject({ status: 401, code: 'INVALID_CREDENTIALS' });

    await expect(
      errHandler({
        config: { url: '/api/auth/login' },
        response: {
          status: 429,
          headers: { 'retry-after': '60' },
          data: { error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests' } },
        },
      })
    ).rejects.toMatchObject({ status: 429, retryAfter: 60 });

    expect(logoutSpy).not.toHaveBeenCalled();
    expect(auth.token).toBe('existing-token');
    expect(routerMock.replace).not.toHaveBeenCalled();
    expect(ui.toasts).toHaveLength(0);
  });

  it('does NOT logout or redirect on 401/429 from /api/auth/change-password, but DOES on /api/auth/me 401', async () => {
    const auth = useAuthStore();
    const ui = useUiStore();
    auth.setAuth('existing-token', { id: 2, role: 'volunteer' });
    const logoutSpy = vi.spyOn(auth, 'logout');

    const errHandler = client.interceptors.response.handlers[0].rejected;

    await expect(
      errHandler({
        config: { url: '/api/auth/change-password' },
        response: {
          status: 401,
          data: { error: { code: 'INVALID_CREDENTIALS', message: 'Current password is incorrect' } },
        },
      })
    ).rejects.toMatchObject({ status: 401, code: 'INVALID_CREDENTIALS' });

    await expect(
      errHandler({
        config: { url: '/api/auth/change-password' },
        response: {
          status: 429,
          headers: { 'retry-after': '30' },
          data: { error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests' } },
        },
      })
    ).rejects.toMatchObject({ status: 429, retryAfter: 30 });

    expect(logoutSpy).not.toHaveBeenCalled();
    expect(routerMock.replace).not.toHaveBeenCalled();
    expect(ui.toasts).toHaveLength(0);

    await expect(
      errHandler({
        config: { url: '/api/auth/me' },
        response: {
          status: 401,
          data: { error: { code: 'UNAUTHORIZED', message: 'Token revoked' } },
        },
      })
    ).rejects.toMatchObject({ status: 401, code: 'UNAUTHORIZED' });

    expect(logoutSpy).toHaveBeenCalledTimes(1);
    expect(routerMock.replace).toHaveBeenCalledWith({
      path: '/login',
      query: { redirect: '/dogs/12?tab=cases' },
    });
  });

  it('tracks activeRequests in uiStore on request/response unless skipGlobalLoader is set', async () => {
    const ui = useUiStore();
    const reqHandler = client.interceptors.request.handlers[0].fulfilled;
    const resHandler = client.interceptors.response.handlers[0].fulfilled;

    expect(ui.activeRequests).toBe(0);
    reqHandler({ headers: {} });
    expect(ui.activeRequests).toBe(1);
    expect(ui.isLoading).toBe(true);

    resHandler({ config: {}, data: { ok: true } });
    expect(ui.activeRequests).toBe(0);

    reqHandler({ headers: {}, skipGlobalLoader: true });
    expect(ui.activeRequests).toBe(0);
  });
});
