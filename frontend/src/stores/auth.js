import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { queryClient } from '@/api/queryClient';

const TOKEN_KEY = 'pfa_access_token';
const USER_KEY = 'pfa_user';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(null);
  const user = ref(null);

  const isAuthenticated = computed(() => Boolean(token.value));
  const role = computed(() => user.value?.role || null);

  function hydrate() {
    try {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      const savedUser = localStorage.getItem(USER_KEY);
      token.value = savedToken || null;
      user.value = savedUser ? JSON.parse(savedUser) : null;
    } catch {
      token.value = null;
      user.value = null;
    }
  }

  /**
   * Persist access token and user profile after login or /me refresh.
   * @param {string} accessToken
   * @param {object} userProfile
   */
  function setAuth(accessToken, userProfile) {
    token.value = accessToken;
    user.value = userProfile;
    try {
      localStorage.setItem(TOKEN_KEY, accessToken);
      localStorage.setItem(USER_KEY, JSON.stringify(userProfile));
    } catch {
      // Ignore storage quota errors
    }
  }

  /**
   * Clear auth credentials, TanStack Vue Query cache, and field drafts.
   */
  function logout() {
    token.value = null;
    user.value = null;
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      // Clear any saved offline/field form drafts
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('pfa_draft_')) {
          localStorage.removeItem(key);
        }
      });
    } catch {
      // Ignore storage errors
    }
    queryClient.clear();
  }

  return {
    token,
    user,
    role,
    isAuthenticated,
    hydrate,
    setAuth,
    logout,
  };
});
