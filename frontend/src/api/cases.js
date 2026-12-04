import { apiClient } from '@/api/client';

/**
 * List cases for a dog via GET /api/dogs/{dog_id}/cases.
 * @param {number|string} dogId
 * @param {{ page?: number, per_page?: number }} [params]
 */
export async function getDogCases(dogId, params = { per_page: 50 }) {
  const { data } = await apiClient.get(`/api/dogs/${dogId}/cases`, { params });
  return data;
}

/**
 * Create a case for a dog via POST /api/dogs/{dog_id}/cases.
 * @param {number|string} dogId
 * @param {Record<string, unknown>} payload
 */
export async function createCase(dogId, payload) {
  const { data } = await apiClient.post(`/api/dogs/${dogId}/cases`, payload);
  return data;
}

/**
 * Update a case via PATCH /api/dogs/{dog_id}/cases/{case_id}.
 * @param {number|string} dogId
 * @param {number|string} caseId
 * @param {Record<string, unknown>} payload
 */
export async function updateCase(dogId, caseId, payload) {
  const { data } = await apiClient.patch(`/api/dogs/${dogId}/cases/${caseId}`, payload);
  return data;
}

/**
 * Soft-delete a case via DELETE /api/dogs/{dog_id}/cases/{case_id} (Admin only).
 * @param {number|string} dogId
 * @param {number|string} caseId
 */
export async function deleteCase(dogId, caseId) {
  const { data } = await apiClient.delete(`/api/dogs/${dogId}/cases/${caseId}`);
  return data;
}
