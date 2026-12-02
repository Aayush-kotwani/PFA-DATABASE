import { apiClient } from '@/api/client';

/**
 * Fetch overdue and upcoming vaccinations within the given day window.
 * @param {number} [days=30]
 * @returns {Promise<{ as_of: string, days: number, overdue: Array, upcoming: Array }>}
 */
export async function getDueVaccinations(days = 30) {
  const { data } = await apiClient.get('/api/vaccinations/due', {
    params: { days },
  });
  return data;
}
