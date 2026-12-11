import { onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';

const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
export const DEFAULT_IDLE_TIMEOUT_MS = 30 * 60 * 1000;
export const DEFAULT_WARNING_BEFORE_MS = 2 * 60 * 1000;

/**
 * Automatically logs out authenticated staff after prolonged inactivity,
 * showing a warning toast before expiry and clearing listeners/timers on unmount.
 * @param {{ timeoutMs?: number, warningBeforeMs?: number }} [options]
 */
export function useIdleLogout({
  timeoutMs = DEFAULT_IDLE_TIMEOUT_MS,
  warningBeforeMs = DEFAULT_WARNING_BEFORE_MS,
} = {}) {
  const authStore = useAuthStore();
  const uiStore = useUiStore();
  const router = useRouter();
  const { t } = useI18n();

  let warningTimer = null;
  let logoutTimer = null;
  let listenersAttached = false;

  function clearTimers() {
    if (warningTimer) {
      clearTimeout(warningTimer);
      warningTimer = null;
    }
    if (logoutTimer) {
      clearTimeout(logoutTimer);
      logoutTimer = null;
    }
  }

  function handleExpiry() {
    clearTimers();
    detachListeners();
    authStore.logout();
    uiStore.addToast({
      severity: 'warning',
      title: t('auth.idleExpired'),
      message: t('auth.idleExpired'),
    });
    router.replace('/login');
  }

  function resetTimers() {
    clearTimers();
    if (!authStore.isAuthenticated) return;

    const warnDelay = timeoutMs - warningBeforeMs;
    if (warnDelay > 0 && warningBeforeMs > 0) {
      warningTimer = setTimeout(() => {
        uiStore.addToast({
          severity: 'warning',
          title: t('auth.idleWarningTitle'),
          message: t('auth.idleWarning'),
        });
      }, warnDelay);
    }

    logoutTimer = setTimeout(handleExpiry, timeoutMs);
  }

  function onActivity() {
    resetTimers();
  }

  function attachListeners() {
    if (listenersAttached) return;
    for (const evt of ACTIVITY_EVENTS) {
      window.addEventListener(evt, onActivity, { passive: true });
    }
    listenersAttached = true;
  }

  function detachListeners() {
    if (!listenersAttached) return;
    for (const evt of ACTIVITY_EVENTS) {
      window.removeEventListener(evt, onActivity);
    }
    listenersAttached = false;
  }

  watch(
    () => authStore.isAuthenticated,
    (authed) => {
      if (authed) {
        attachListeners();
        resetTimers();
      } else {
        clearTimers();
        detachListeners();
      }
    },
    { immediate: true },
  );

  onUnmounted(() => {
    clearTimers();
    detachListeners();
  });

  return { resetTimers, clearTimers };
}
