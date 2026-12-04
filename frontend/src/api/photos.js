import { apiClient } from '@/api/client';

/**
 * Upload a compressed photo for a dog via POST /api/dogs/{dog_id}/photos.
 * Uses multipart/form-data with field name 'file' per PhotoUploadInSchema.
 *
 * @param {number|string} dogId
 * @param {{ file: File|Blob, photo_type?: string, is_primary?: boolean, case_id?: number|null }} options
 * @returns {Promise<Record<string, unknown>>}
 */
export async function uploadDogPhoto(
  dogId,
  { file, photo_type = 'intake', is_primary = true, case_id = null },
) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('photo_type', photo_type);
  formData.append('is_primary', String(Boolean(is_primary)));
  if (case_id !== null && case_id !== undefined) {
    formData.append('case_id', String(case_id));
  }

  const { data } = await apiClient.post(`/api/dogs/${dogId}/photos`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

/**
 * List photos for a dog via GET /api/dogs/{dog_id}/photos.
 * @param {number|string} dogId
 * @returns {Promise<{ items: Array }>}
 */
export async function getDogPhotos(dogId) {
  const { data } = await apiClient.get(`/api/dogs/${dogId}/photos`);
  return data;
}

/**
 * Update photo metadata (e.g. set primary) via PATCH /api/dogs/{dog_id}/photos/{photo_id}.
 * @param {number|string} dogId
 * @param {number|string} photoId
 * @param {{ is_primary?: boolean, photo_type?: string, case_id?: number|null }} payload
 */
export async function updateDogPhoto(dogId, photoId, payload) {
  const { data } = await apiClient.patch(`/api/dogs/${dogId}/photos/${photoId}`, payload);
  return data;
}

/**
 * Soft-delete a photo via DELETE /api/dogs/{dog_id}/photos/{photo_id} (Admin only).
 * @param {number|string} dogId
 * @param {number|string} photoId
 */
export async function deleteDogPhoto(dogId, photoId) {
  const { data } = await apiClient.delete(`/api/dogs/${dogId}/photos/${photoId}`);
  return data;
}
