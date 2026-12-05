import { apiClient } from '@/api/client';

/**
 * Fetch operational areas via GET /api/areas.
 * @param {{ page?: number, per_page?: number, is_active?: boolean }} [params]
 * @returns {Promise<{ items: Array, page: number, per_page: number, total: number }>}
 */
export async function getAreas(params = { per_page: 100 }) {
  const { data } = await apiClient.get('/api/areas', { params });
  return data;
}

/**
 * Fetch a single operational area via GET /api/areas/{area_id}.
 * @param {number|string} areaId
 * @returns {Promise<object>}
 */
export async function getArea(areaId) {
  const { data } = await apiClient.get(`/api/areas/${areaId}`);
  return data;
}
