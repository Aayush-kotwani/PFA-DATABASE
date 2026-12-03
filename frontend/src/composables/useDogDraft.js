import { onUnmounted, ref } from 'vue';

export const ADD_DOG_DRAFT_KEY = 'pfa_draft_add_dog';

/**
 * Debounced localStorage draft persistence for the Add Dog stepper.
 * Never logs draft contents (which may include guardian_phone).
 */
export function useDogDraft() {
  const hasDraft = ref(false);
  const savedAt = ref('');
  let timer = null;

  function readRawDraft() {
    try {
      const raw = localStorage.getItem(ADD_DOG_DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.values) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }

  function checkDraft() {
    const existing = readRawDraft();
    hasDraft.value = Boolean(existing);
    savedAt.value = existing?.savedAt || '';
  }

  function saveDraftNow(values) {
    try {
      const timestamp = new Date().toISOString();
      localStorage.setItem(
        ADD_DOG_DRAFT_KEY,
        JSON.stringify({ savedAt: timestamp, values }),
      );
      hasDraft.value = true;
      savedAt.value = timestamp;
    } catch {
      // Ignore storage quota errors
    }
  }

  function saveDraftDebounced(values, delayMs = 300) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      saveDraftNow(values);
    }, delayMs);
  }

  function restoreDraft() {
    const existing = readRawDraft();
    return existing?.values || null;
  }

  function clearDraft() {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    try {
      localStorage.removeItem(ADD_DOG_DRAFT_KEY);
    } catch {
      // Ignore storage errors
    }
    hasDraft.value = false;
    savedAt.value = '';
  }

  checkDraft();

  onUnmounted(() => {
    if (timer) clearTimeout(timer);
  });

  return {
    hasDraft,
    savedAt,
    saveDraftNow,
    saveDraftDebounced,
    restoreDraft,
    clearDraft,
    checkDraft,
  };
}
