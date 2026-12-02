import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

const THEME_KEY = 'pfa_theme';
const PRESET_KEY = 'pfa_preset';
const SIDEBAR_KEY = 'pfa_sidebar_collapsed';
const VALID_PRESETS = ['forest', 'teal', 'ocean'];

let toastCounter = 0;

export const useUiStore = defineStore('ui', () => {
  const theme = ref('light');
  const preset = ref('forest');
  const sidebarCollapsed = ref(false);
  const toasts = ref([]);
  const activeRequests = ref(0);
  const loaderVisible = ref(false);

  let loaderStartTime = 0;
  let hideTimer = null;

  const isLoading = computed(() => loaderVisible.value);

  function hydrateAppearance() {
    try {
      sidebarCollapsed.value = localStorage.getItem(SIDEBAR_KEY) === '1';

      const savedPreset = localStorage.getItem(PRESET_KEY);
      setPreset(VALID_PRESETS.includes(savedPreset) ? savedPreset : 'forest');

      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
      } else {
        const prefersDark =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-color-scheme: dark)').matches;
        setTheme(prefersDark ? 'dark' : 'light');
      }
    } catch {
      setPreset('forest');
      setTheme('light');
    }
  }

  function setSidebarCollapsed(next) {
    sidebarCollapsed.value = Boolean(next);
    try {
      localStorage.setItem(SIDEBAR_KEY, sidebarCollapsed.value ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }

  function toggleSidebar() {
    setSidebarCollapsed(!sidebarCollapsed.value);
  }

  /**
   * @param {'light'|'dark'} nextTheme
   */
  function setTheme(nextTheme) {
    const valid = nextTheme === 'dark' ? 'dark' : 'light';
    theme.value = valid;
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = valid;
    }
    try {
      localStorage.setItem(THEME_KEY, valid);
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * @param {'forest'|'teal'|'ocean'} nextPreset
   */
  function setPreset(nextPreset) {
    const valid = VALID_PRESETS.includes(nextPreset) ? nextPreset : 'forest';
    preset.value = valid;
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.preset = valid;
    }
    try {
      localStorage.setItem(PRESET_KEY, valid);
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * Show a stacked toast notification. Supports 429 retryAfter live countdown.
   * @param {object} opts
   * @param {'success'|'error'|'warning'|'info'} [opts.severity='info']
   * @param {string} [opts.title]
   * @param {string} opts.message
   * @param {number|null} [opts.retryAfter=null]
   * @param {number} [opts.duration=4500]
   */
  function addToast({ severity = 'info', title = '', message, retryAfter = null, duration = 4500 }) {
    const id = ++toastCounter;
    const item = {
      id,
      severity,
      title,
      message,
      retryAfter,
      timerId: null,
    };
    toasts.value.push(item);

    if (retryAfter && retryAfter > 0) {
      const interval = setInterval(() => {
        const target = toasts.value.find((t) => t.id === id);
        if (!target) {
          clearInterval(interval);
          return;
        }
        if (target.retryAfter > 1) {
          target.retryAfter -= 1;
        } else {
          clearInterval(interval);
          removeToast(id);
        }
      }, 1000);
      item.timerId = interval;
    } else if (duration > 0) {
      setTimeout(() => removeToast(id), duration);
    }
    return id;
  }

  function removeToast(id) {
    const idx = toasts.value.findIndex((t) => t.id === id);
    if (idx !== -1) {
      const [removed] = toasts.value.splice(idx, 1);
      if (removed.timerId) clearInterval(removed.timerId);
    }
  }

  function startRequest() {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (activeRequests.value === 0) {
      loaderStartTime = Date.now();
      loaderVisible.value = true;
    }
    activeRequests.value += 1;
  }

  function finishRequest() {
    activeRequests.value = Math.max(0, activeRequests.value - 1);
    if (activeRequests.value === 0) {
      const elapsed = Date.now() - loaderStartTime;
      const remaining = Math.max(0, 300 - elapsed);
      hideTimer = setTimeout(() => {
        if (activeRequests.value === 0) {
          loaderVisible.value = false;
        }
      }, remaining);
    }
  }

  return {
    theme,
    preset,
    sidebarCollapsed,
    toasts,
    activeRequests,
    isLoading,
    hydrateAppearance,
    setSidebarCollapsed,
    toggleSidebar,
    setTheme,
    setPreset,
    addToast,
    removeToast,
    startRequest,
    finishRequest,
  };
});
