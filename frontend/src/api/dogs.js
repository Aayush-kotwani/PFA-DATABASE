import { apiClient } from '@/api/client';

/**
 * Strip empty, null, or undefined values from query params before sending to GET /api/dogs.
 * Prevents 422 validation errors from empty strings on enum/int/date params.
 * @param {Record<string, unknown>} [params]
 * @returns {Record<string, unknown>}
 */
export function cleanDogQueryParams(params = {}) {
  const cleaned = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed !== '') {
        cleaned[key] = trimmed;
      }
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

/**
 * Fetch paginated dogs list via GET /api/dogs.
 * @param {{
 *   page?: number,
 *   per_page?: number,
 *   search?: string,
 *   area_id?: number|string,
 *   status?: string,
 *   sex?: string,
 *   created_from?: string,
 *   created_to?: string,
 * }} [params]
 * @returns {Promise<{ items: Array, page: number, per_page: number, total: number }>}
 */
export async function getDogs(params = {}) {
  const { data } = await apiClient.get('/api/dogs', {
    params: cleanDogQueryParams(params),
  });
  return data;
}

/**
 * Search non-deleted dogs via GET /api/dogs (used by GlobalSearchModal).
 * @param {{ search?: string, per_page?: number }} [params]
 */
export async function searchDogs({ search = '', per_page = 8 } = {}) {
  return getDogs({ search, per_page });
}

/**
 * Create a new dog record via POST /api/dogs.
 * @param {Record<string, unknown>} payload
 * @returns {Promise<Record<string, unknown>>}
 */
export async function createDog(payload) {
  const { data } = await apiClient.post('/api/dogs', payload);
  return data;
}

/**
 * Fetch a single dog by ID via GET /api/dogs/{dog_id}.
 * @param {number|string} dogId
 */
export async function getDog(dogId) {
  const { data } = await apiClient.get(`/api/dogs/${dogId}`);
  return data;
}

/**
 * Update a dog record via PATCH /api/dogs/{dog_id}.
 * @param {number|string} dogId
 * @param {Record<string, unknown>} payload
 */
export async function updateDog(dogId, payload) {
  const { data } = await apiClient.patch(`/api/dogs/${dogId}`, payload);
  return data;
}

/**
 * Soft-delete (archive) a dog via DELETE /api/dogs/{dog_id} (Admin only).
 * @param {number|string} dogId
 */
export async function deleteDog(dogId) {
  const { data } = await apiClient.delete(`/api/dogs/${dogId}`);
  return data;
}

/**
 * Rotate a dog's QR/public token via POST /api/dogs/{dog_id}/rotate-token (Admin only).
 * @param {number|string} dogId
 */
export async function rotateDogToken(dogId) {
  const { data } = await apiClient.post(`/api/dogs/${dogId}/rotate-token`);
  return data;
}

/**
 * Fetch authenticated QR PNG blob via GET /api/dogs/{dog_id}/qr.png.
 * @param {number|string} dogId
 * @returns {Promise<Blob>}
 */
export async function getDogQrBlob(dogId) {
  const { data } = await apiClient.get(`/api/dogs/${dogId}/qr.png`, {
    responseType: 'blob',
  });
  return data;
}
