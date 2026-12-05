import { apiClient } from '@/api/client';

/**
 * Fetch allow-listed public dog summary by public_token (no auth required).
 * Backend returns 404 when ENABLE_PUBLIC_ENDPOINT is false.
 * @param {string} token
 */
export async function getPublicDog(token) {
  const { data } = await apiClient.get(`/api/public/dogs/${encodeURIComponent(token)}`);
  return data;
}
