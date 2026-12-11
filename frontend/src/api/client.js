import axios from 'axios';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import { normalizeApiError } from '@/utils/errors';

function safeUiStore() {
  try {
    return useUiStore();
  } catch {
    return null;
  }
}

/**
 * Create and configure the shared Axios instance.
 * Exported as factory for unit testing with mocked router/stores.
 */
export function createApiClient({ routerRef = null } = {}) {
  const baseURL = (
    import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000'
  ).replace(/\/+$/, '');

  const client = axios.create({
    baseURL,
    timeout: 15000,
  });

  client.interceptors.request.use((config) => {
    if (!config.skipGlobalLoader) {
      safeUiStore()?.startRequest();
    }
    const auth = useAuthStore();
    if (auth.token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${auth.token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => {
      if (!response?.config?.skipGlobalLoader) {
        safeUiStore()?.finishRequest();
      }
      return response;
    },
    async (error) => {
      if (!error?.config?.skipGlobalLoader) {
        safeUiStore()?.finishRequest();
      }
      if (error?.response?.data && typeof error.response.data.text === 'function') {
        try {
          const text = await error.response.data.text();
          error.response.data = JSON.parse(text);
        } catch {
          // Keep original data when non-JSON blob fails
        }
      }
      const normalized = normalizeApiError(error);
      const auth = useAuthStore();
      const ui = useUiStore();
      const requestUrl = String(error?.config?.url || '');
      const isSelfAuthRequest =
        requestUrl === '/api/auth/login' ||
        requestUrl.endsWith('/api/auth/login') ||
        requestUrl === '/api/auth/change-password' ||
        requestUrl.endsWith('/api/auth/change-password');

      // Login and change-password handle their own 401/403/422/429 inline banners without clearing existing state or global toasts
      if (isSelfAuthRequest) {
        return Promise.reject(normalized);
      }

      if (normalized.status === 401) {
        auth.logout();
        ui.addToast({
          severity: 'error',
          title: 'Session Expired',
          message: normalized.message,
        });
        if (routerRef?.currentRoute?.value) {
          const currentPath = routerRef.currentRoute.value.fullPath;
          if (!currentPath.startsWith('/login')) {
            routerRef.replace({ path: '/login', query: { redirect: currentPath } });
          }
        }
      } else if (normalized.status === 403) {
        ui.addToast({
          severity: 'error',
          title: 'Access Denied',
          message: normalized.message,
        });
      } else if (normalized.status === 429) {
        ui.addToast({
          severity: 'warning',
          title: 'Rate Limited',
          message: normalized.message,
          retryAfter: normalized.retryAfter,
        });
      } else if (normalized.status >= 500 || normalized.status === 0) {
        ui.addToast({
          severity: 'error',
          title: normalized.status === 0 ? 'Network Error' : 'Server Error',
          message: normalized.message,
        });
      }

      return Promise.reject(normalized);
    }
  );

  return client;
}

let activeRouter = null;

export function bindApiRouter(router) {
  activeRouter = router;
}

export const apiClient = createApiClient({
  routerRef: {
    get currentRoute() {
      return activeRouter?.currentRoute;
    },
    replace(loc) {
      return activeRouter?.replace(loc);
    },
  },
});
