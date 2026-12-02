<script setup>
import { ref, watch, nextTick, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Search, X } from 'lucide-vue-next';
import { searchDogs } from '@/api/dogs';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import ErrorState from '@/components/base/ErrorState.vue';
import StatusBadge from '@/components/base/StatusBadge.vue';
import AreaChip from '@/components/domain/AreaChip.vue';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close']);

const router = useRouter();
const { t } = useI18n();

const dialogRef = ref(null);
const inputRef = ref(null);
const query = ref('');
const results = ref([]);
const loading = ref(false);
const errorMessage = ref('');
const hasSearched = ref(false);

let debounceTimer = null;
let activeRequestId = 0;
let previouslyFocused = null;

function clearDebounce() {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
}

async function executeSearch(term) {
  const trimmed = term.trim();
  if (!trimmed) {
    activeRequestId += 1;
    loading.value = false;
    errorMessage.value = '';
    results.value = [];
    hasSearched.value = false;
    return;
  }

  const requestId = ++activeRequestId;
  loading.value = true;
  errorMessage.value = '';

  try {
    const data = await searchDogs({ search: trimmed, per_page: 8 });
    if (requestId !== activeRequestId) return;
    results.value = Array.isArray(data?.items) ? data.items : [];
    hasSearched.value = true;
  } catch (err) {
    if (requestId !== activeRequestId) return;
    errorMessage.value = err?.message || t('errors.serverErrorDesc');
    results.value = [];
    hasSearched.value = true;
  } finally {
    if (requestId === activeRequestId) {
      loading.value = false;
    }
  }
}

function runSearchNow() {
  clearDebounce();
  executeSearch(query.value);
}

function selectDog(dog) {
  emit('close');
  router.push(`/dogs/${dog.id}`);
}

function getFocusableElements() {
  if (!dialogRef.value) return [];
  return Array.from(
    dialogRef.value.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
}

function onKeydown(event) {
  if (!props.open) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
    return;
  }
  if (event.key === 'Tab') {
    const focusables = getFocusableElements();
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

watch(query, (val) => {
  clearDebounce();
  if (!val.trim()) {
    executeSearch('');
    return;
  }
  debounceTimer = setTimeout(() => {
    executeSearch(val);
  }, 250);
});

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      previouslyFocused = document.activeElement;
      document.addEventListener('keydown', onKeydown);
      await nextTick();
      inputRef.value?.focus();
    } else {
      clearDebounce();
      activeRequestId += 1;
      document.removeEventListener('keydown', onKeydown);
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
      previouslyFocused = null;
    }
  },
);

onUnmounted(() => {
  clearDebounce();
  document.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      data-testid="global-search-modal"
      class="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4"
    >
      <div
        class="fixed inset-0 bg-black/50"
        aria-hidden="true"
        @click="emit('close')"
      />

      <div
        ref="dialogRef"
        role="dialog"
        aria-modal="true"
        :aria-label="t('nav.searchTitle')"
        class="relative z-10 w-full max-w-xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl overflow-hidden"
      >
        <div class="flex items-center gap-2 px-4 h-14 border-b border-[var(--color-border)]">
          <Search class="w-5 h-5 text-[var(--color-text-muted)] shrink-0" aria-hidden="true" />
          <label for="global-search-input" class="sr-only">{{ t('nav.searchTitle') }}</label>
          <input
            id="global-search-input"
            ref="inputRef"
            v-model="query"
            data-testid="global-search-input"
            type="search"
            autocomplete="off"
            :placeholder="t('nav.searchPlaceholder')"
            class="flex-1 bg-transparent text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-placeholder)] focus:outline-none min-h-[44px]"
          />
          <button
            type="button"
            data-testid="global-search-close"
            class="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
            :aria-label="t('common.close')"
            @click="emit('close')"
          >
            <X class="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div class="max-h-[60vh] overflow-y-auto p-4">
          <div v-if="loading" data-testid="global-search-loading" class="space-y-3">
            <AppSkeleton height="52px" />
            <AppSkeleton height="52px" />
            <AppSkeleton height="52px" />
          </div>

          <ErrorState
            v-else-if="errorMessage"
            data-testid="global-search-error"
            :message="errorMessage"
            :loading="loading"
            @retry="runSearchNow"
          />

          <p
            v-else-if="!query.trim()"
            data-testid="global-search-prompt"
            class="py-6 text-center text-sm text-[var(--color-text-muted)]"
          >
            {{ t('nav.searchPrompt') }}
          </p>

          <EmptyState
            v-else-if="hasSearched && results.length === 0"
            data-testid="global-search-empty"
            :title="t('nav.searchEmpty')"
            :description="t('nav.searchEmptyDesc')"
          />

          <ul v-else-if="results.length > 0" data-testid="global-search-results" class="space-y-2">
            <li v-for="dog in results" :key="dog.id">
              <button
                type="button"
                class="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--color-border)] hover:bg-[var(--color-surface-subtle)] text-left transition-colors min-h-[44px]"
                @click="selectDog(dog)"
              >
                <div class="min-w-0 space-y-1">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-mono text-sm font-semibold text-[var(--color-text-primary)]">
                      {{ dog.dog_code }}
                    </span>
                    <StatusBadge v-if="dog.status" :status="dog.status" />
                  </div>
                  <p
                    v-if="dog.guardian_name || dog.landmark"
                    class="text-xs text-[var(--color-text-muted)] truncate"
                  >
                    {{ [dog.guardian_name, dog.landmark].filter(Boolean).join(' • ') }}
                  </p>
                </div>

                <AreaChip
                  v-if="dog.area"
                  :name="dog.area.name"
                  :color-hex="dog.area.color_hex"
                  :ward="dog.area.ward"
                />
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </Teleport>
</template>
