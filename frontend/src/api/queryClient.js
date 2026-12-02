import { QueryClient } from '@tanstack/vue-query';

const NON_RETRYABLE_STATUSES = new Set([401, 403, 404, 422, 429]);

/**
 * Shared TanStack Vue Query client with safe defaults and no retries on auth/not-found errors.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: true,
      retry(failureCount, error) {
        if (error?.status && NON_RETRYABLE_STATUSES.has(error.status)) {
          return false;
        }
        return failureCount < 2;
      },
    },
    mutations: {
      retry: false,
    },
  },
});

/**
 * Standardized query key factory for consistent cache invalidation.
 */
export const queryKeys = {
  authMe: () => ['auth', 'me'],
  dashboardStats: () => ['dashboard', 'stats'],
  dogs: (params = {}) => ['dogs', 'list', params],
  dog: (id) => ['dogs', 'detail', String(id)],
  dogCases: (id, params = {}) => ['dogs', String(id), 'cases', params],
  dogVaccinations: (id, params = {}) => ['dogs', String(id), 'vaccinations', params],
  dogPhotos: (id) => ['dogs', String(id), 'photos'],
  vaccinationsDue: (days = 30) => ['vaccinations', 'due', days],
  areas: (params = {}) => ['areas', 'list', params],
  users: (params = {}) => ['users', 'list', params],
  auditLogs: (params = {}) => ['audit-logs', 'list', params],
};
