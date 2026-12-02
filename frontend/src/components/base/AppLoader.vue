<template>
  <div
    v-if="visible"
    class="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-4 bg-[var(--color-bg)]"
    role="status"
    aria-live="polite"
    :aria-label="$t('common.loading')"
  >
    <div class="relative grid h-[68px] w-[68px] place-items-center">
      <div
        class="absolute inset-0 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)] animate-spin"
      />
      <div
        class="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-primary)] text-white shadow-[var(--shadow-sm)]"
      >
        <ShieldCheck class="w-5 h-5" :stroke-width="1.75" aria-hidden="true" />
      </div>
    </div>

    <div class="text-center">
      <div class="text-base font-semibold text-[var(--color-ink-dark)]">
        {{ $t('common.appName') }}
      </div>
      <div class="mt-1 text-[13px] text-[var(--color-text-muted)]">
        {{ message || $t('common.loading') }}
      </div>
    </div>

    <div class="h-1 w-[200px] overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
      <div class="h-full w-2/3 rounded-full bg-[var(--color-primary)] animate-pulse" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { ShieldCheck } from 'lucide-vue-next';
import { useUiStore } from '@/stores/ui';

const props = defineProps({
  forceShow: { type: Boolean, default: false },
  message: { type: String, default: '' },
});

const ui = useUiStore();
const visible = computed(() => props.forceShow || ui.isLoading);
</script>
