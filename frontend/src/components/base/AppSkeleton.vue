<template>
  <div
    class="animate-pulse bg-[var(--color-surface-subtle)]"
    :class="roundedClass"
    :style="{ width, height }"
    aria-hidden="true"
  />
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  width: { type: String, default: '100%' },
  height: { type: String, default: '20px' },
  rounded: { type: String, default: 'md' }, // sm | md | lg | full
});

const roundedClass = computed(() => {
  const map = {
    sm: 'rounded-md',
    md: 'rounded-lg',
    lg: 'rounded-xl',
    full: 'rounded-full',
  };
  return map[props.rounded] || 'rounded-lg';
});
</script>
