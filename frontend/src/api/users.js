import { apiClient } from '@/api/client';

/**
 * Fetch paginated users via GET /api/users (Admin only).
 * Backend accepts strictly `page` and `per_page`.
 * @param {{ page?: number, per_page?: number }} [params]
 * @returns {Promise<{ items: Array, page: number, per_page: number, total: number }>}
 */
export async function getUsers({ page = 1, per_page = 20 } = {}) {
  const { data } = await apiClient.get('/api/users', {
    params: { page, per_page },
  });
  return data;
}

/**
 * Create a new staff user via POST /api/users (Admin only).
 * @param {{ name: string, email: string, password: string, role?: 'admin'|'volunteer', is_active?: boolean }} payload
 * @returns {Promise<object>}
 */
export async function createUser(payload) {
  const { data } = await apiClient.post('/api/users', payload);
  return data;
}

/**
 * Update an existing user via PATCH /api/users/{user_id} (Admin only).
 * @param {number|string} userId
 * @param {{ name?: string, role?: 'admin'|'volunteer', is_active?: boolean }} payload
 * @returns {Promise<object>}
 */
export async function updateUser(userId, payload) {
  const { data } = await apiClient.patch(`/api/users/${userId}`, payload);
  return data;
}

/**
 * Administratively reset a user's password via POST /api/users/{user_id}/reset-password (Admin only).
 * @param {number|string} userId
 * @param {{ new_password: string }} payload
 * @returns {Promise<{ message: string }>}
 */
export async function resetUserPassword(userId, payload) {
  const { data } = await apiClient.post(`/api/users/${userId}/reset-password`, payload);
  return data;
}
