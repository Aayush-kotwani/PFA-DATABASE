import { apiClient } from '@/api/client';

/**
 * Fetch recent audit log entries (Admin only).
 * @param {number} [perPage=5]
 * @returns {Promise<{ items: Array, page: number, per_page: number, total: number }>}
 */
export async function getRecentAuditLogs(perPage = 5) {
  const { data } = await apiClient.get('/api/audit-logs', {
    params: { page: 1, per_page: perPage },
  });
  return data;
}
