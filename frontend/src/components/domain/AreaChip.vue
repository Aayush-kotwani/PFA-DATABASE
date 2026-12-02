<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-text-secondary)]"
  >
    <span
      class="h-2.5 w-2.5 shrink-0 rounded-full border border-[var(--color-dot-outline)]"
      :style="{ backgroundColor: colorHex }"
      aria-hidden="true"
    />
    <span>{{ name }}</span>
    <span v-if="ward" class="text-[var(--color-text-muted)]">• {{ ward }}</span>
  </span>
</template>

<script setup>
defineProps({
  name: { type: String, required: true },
  colorHex: { type: String, required: true },
  ward: { type: String, default: '' },
});
</script>
