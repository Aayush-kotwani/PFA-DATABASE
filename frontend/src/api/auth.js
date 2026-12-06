import { apiClient } from '@/api/client';

/**
 * Authenticate staff user and return { access_token, token_type, user }.
 * @param {{ email: string, password: string }} credentials
 */
export async function login(credentials) {
  const { data } = await apiClient.post('/api/auth/login', credentials);
  return data;
}

/**
 * Fetch the currently authenticated user profile.
 */
export async function fetchMe() {
  const { data } = await apiClient.get('/api/auth/me');
  return data;
}

export const getMe = fetchMe;

/**
 * Change own password (bumps token_version on backend).
 * @param {{ current_password: string, new_password: string }} payload
 */
export async function changePassword(payload) {
  const { data } = await apiClient.post('/api/auth/change-password', payload);
  return data;
}
