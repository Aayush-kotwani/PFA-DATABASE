import { apiClient } from '@/api/client';

/**
 * Fetch aggregated operational dashboard statistics.
 * @returns {Promise<import('@/types').DashboardStatsOut>}
 */
export async function getDashboardStats() {
  const { data } = await apiClient.get('/api/dashboard/stats');
  return data;
}
