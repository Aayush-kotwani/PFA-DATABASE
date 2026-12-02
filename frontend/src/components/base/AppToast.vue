<template>
  <div
    class="pointer-events-none fixed top-4 right-4 left-4 md:left-auto z-[300] flex flex-col gap-2 md:w-96"
    aria-live="polite"
  >
    <div
      v-for="toast in ui.toasts"
      :key="toast.id"
      role="status"
      class="pointer-events-auto flex items-start gap-3 rounded-xl border border-[var(--color-border)] p-3.5 shadow-[var(--shadow-lg)]"
      :style="toastStyle(toast.severity)"
    >
      <div class="min-w-0 flex-1">
        <div v-if="toast.title" class="text-[13px] font-semibold">
          {{ toast.title }}
        </div>
        <div class="text-[13px] leading-snug">
          <template v-if="toast.retryAfter">
            {{ $t('auth.rateLimited', { seconds: toast.retryAfter }) }}
          </template>
          <template v-else>
            {{ toast.message }}
          </template>
        </div>
      </div>
      <button
        type="button"
        class="grid min-h-[44px] min-w-[44px] md:min-h-[36px] md:min-w-[36px] shrink-0 place-items-center rounded-lg opacity-80 hover:opacity-100 cursor-pointer"
        :aria-label="$t('common.close')"
        @click="ui.removeToast(toast.id)"
      >
        <X class="w-4 h-4" :stroke-width="1.75" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { X } from 'lucide-vue-next';
import { useUiStore } from '@/stores/ui';

const ui = useUiStore();

function toastStyle(severity) {
  const map = {
    success: { backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)' },
    warning: { backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)' },
    error: { backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger-text)' },
    info: { backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info-text)' },
  };
  return map[severity] || map.info;
}
</script>
