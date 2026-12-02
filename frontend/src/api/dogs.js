import { apiClient } from '@/api/client';

/**
 * Search non-deleted dogs via GET /api/dogs.
 * Matches backend DogListQuerySchema: { search, per_page }.
 *
 * @param {{ search?: string, per_page?: number }} [params]
 */
export async function searchDogs({ search = '', per_page = 8 } = {}) {
  const trimmed = search.trim();
  const { data } = await apiClient.get('/api/dogs', {
    params: {
      search: trimmed || undefined,
      per_page,
    },
  });
  return data;
}
