import { apiClient } from '@/api/client';

/**
 * Fetch paginated audit log entries via GET /api/audit-logs (Admin only).
 * Strips empty/null/undefined params before sending.
 * @param {{ page?: number, per_page?: number, user_id?: number|string, action?: string, table_name?: string, record_id?: number|string, date_from?: string, date_to?: string }} [params]
 * @returns {Promise<{ items: Array, page: number, per_page: number, total: number }>}
 */
export async function getAuditLogs(params = {}) {
  const cleaned = {};
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      cleaned[key] = val;
    }
  }
  const { data } = await apiClient.get('/api/audit-logs', { params: cleaned });
  return data;
}

/**
 * Fetch recent audit log entries (Admin only).
 * @param {number} [perPage=5]
 * @returns {Promise<{ items: Array, page: number, per_page: number, total: number }>}
 */
export async function getRecentAuditLogs(perPage = 5) {
  return getAuditLogs({ page: 1, per_page: perPage });
}
