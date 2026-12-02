<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="[
      'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
      sizeClasses,
      variantClasses,
    ]"
  >
    <Loader2 v-if="loading" class="w-4 h-4 animate-spin" :stroke-width="1.75" aria-hidden="true" />
    <slot />
  </button>
</template>

<script setup>
import { computed } from 'vue';
import { Loader2 } from 'lucide-vue-next';

const props = defineProps({
  type: { type: String, default: 'button' },
  variant: { type: String, default: 'primary' }, // primary | secondary | danger | danger-outline
  size: { type: String, default: 'md' }, // md | sm
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
});

const sizeClasses = computed(() =>
  props.size === 'sm'
    ? 'min-h-[44px] min-w-[44px] md:min-h-[36px] md:min-w-[36px] px-3 text-xs'
    : 'min-h-[44px] min-w-[44px] px-4 text-[13px]'
);

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'secondary':
      return 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border-control)] hover:bg-[var(--color-surface-subtle)]';
    case 'danger':
      return 'bg-[#DC2626] text-white border border-transparent hover:bg-[#B91C1C]';
    case 'danger-outline':
      return 'bg-[var(--color-surface)] text-[var(--color-danger-text)] border border-[var(--color-border-control)] hover:bg-[var(--color-danger-bg)]';
    default:
      return 'bg-[var(--color-primary)] text-white border border-transparent hover:bg-[var(--color-primary-hover)]';
  }
});
</script>
