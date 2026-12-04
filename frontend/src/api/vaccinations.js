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

/**
 * List vaccinations for a dog via GET /api/dogs/{dog_id}/vaccinations.
 * @param {number|string} dogId
 * @param {{ page?: number, per_page?: number }} [params]
 */
export async function getDogVaccinations(dogId, params = { per_page: 50 }) {
  const { data } = await apiClient.get(`/api/dogs/${dogId}/vaccinations`, { params });
  return data;
}

/**
 * Record a vaccination via POST /api/dogs/{dog_id}/vaccinations.
 * @param {number|string} dogId
 * @param {Record<string, unknown>} payload
 */
export async function createVaccination(dogId, payload) {
  const { data } = await apiClient.post(`/api/dogs/${dogId}/vaccinations`, payload);
  return data;
}

/**
 * Update a vaccination via PATCH /api/dogs/{dog_id}/vaccinations/{vaccination_id}.
 * @param {number|string} dogId
 * @param {number|string} vaccinationId
 * @param {Record<string, unknown>} payload
 */
export async function updateVaccination(dogId, vaccinationId, payload) {
  const { data } = await apiClient.patch(
    `/api/dogs/${dogId}/vaccinations/${vaccinationId}`,
    payload,
  );
  return data;
}

/**
 * Soft-delete a vaccination via DELETE /api/dogs/{dog_id}/vaccinations/{vaccination_id} (Admin only).
 * @param {number|string} dogId
 * @param {number|string} vaccinationId
 */
export async function deleteVaccination(dogId, vaccinationId) {
  const { data } = await apiClient.delete(
    `/api/dogs/${dogId}/vaccinations/${vaccinationId}`,
  );
  return data;
}
