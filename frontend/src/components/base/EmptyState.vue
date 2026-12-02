<template>
  <div
    class="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-border-control)] bg-[var(--color-surface)] px-6 py-10 text-center"
  >
    <div
      class="mb-3 grid h-12 w-12 place-items-center rounded-full bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)]"
    >
      <Inbox class="w-6 h-6" :stroke-width="1.5" aria-hidden="true" />
    </div>
    <h3 class="m-0 text-base font-semibold text-[var(--color-ink-dark)]">
      {{ title || $t('common.noData') }}
    </h3>
    <p v-if="description" class="mt-1.5 mb-0 max-w-sm text-sm text-[var(--color-text-muted)]">
      {{ description }}
    </p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup>
import { Inbox } from 'lucide-vue-next';

defineProps({
  title: { type: String, default: '' },
  description: { type: String, default: '' },
});
</script>
