<template>
  <section
    class="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 md:p-5 shadow-[var(--shadow-xs)]"
  >
    <div v-if="title || $slots.header" class="mb-4 flex items-center justify-between gap-3">
      <h2 v-if="title" class="m-0 text-base font-semibold text-[var(--color-ink-dark)]">
        {{ title }}
      </h2>
      <slot name="header" />
    </div>
    <slot />
  </section>
</template>

<script setup>
defineProps({
  title: { type: String, default: '' },
});
</script>
