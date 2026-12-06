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

/**
 * Create a new operational area via POST /api/areas (Admin only).
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function createArea(payload) {
  const { data } = await apiClient.post('/api/areas', payload);
  return data;
}

/**
 * Update an operational area via PATCH /api/areas/{area_id} (Admin only).
 * @param {number|string} areaId
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateArea(areaId, payload) {
  const { data } = await apiClient.patch(`/api/areas/${areaId}`, payload);
  return data;
}

/**
 * Deactivate an operational area via POST /api/areas/{area_id}/deactivate (Admin only).
 * @param {number|string} areaId
 * @returns {Promise<object>}
 */
export async function deactivateArea(areaId) {
  const { data } = await apiClient.post(`/api/areas/${areaId}/deactivate`);
  return data;
}
