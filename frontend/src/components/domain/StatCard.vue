<script setup>
import { computed } from 'vue';
import { PawPrint, Scissors, Activity, Syringe } from 'lucide-vue-next';

const props = defineProps({
  title: { type: String, required: true },
  value: { type: [Number, String], required: true },
  subtitle: { type: String, default: '' },
  badgeText: { type: String, default: '' },
  badgeTone: { type: String, default: 'neutral' }, // neutral | warning | danger | success
  to: { type: String, default: '' },
  icon: { type: String, default: 'PawPrint' },
});

const ICONS = { PawPrint, Scissors, Activity, Syringe };

const badgeClasses = computed(() => {
  const map = {
    danger: 'bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]',
    warning: 'bg-[var(--color-warning-bg)] text-[var(--color-warning-text)]',
    success: 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]',
    neutral: 'bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)]',
  };
  return map[props.badgeTone] || map.neutral;
});
</script>

<template>
  <component
    :is="to ? 'RouterLink' : 'div'"
    :to="to || undefined"
    class="block rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)] transition-colors"
    :class="
      to
        ? 'hover:border-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] min-h-[44px]'
        : ''
    "
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="m-0 text-xs font-medium text-[var(--color-text-muted)] truncate">
          {{ title }}
        </p>
        <p class="mt-1.5 mb-0 text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
          {{ value }}
        </p>
      </div>

      <div
        class="w-10 h-10 rounded-lg bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)] flex items-center justify-center shrink-0"
      >
        <component :is="ICONS[icon] || PawPrint" class="w-5 h-5" aria-hidden="true" />
      </div>
    </div>

    <div v-if="subtitle || badgeText" class="mt-3 flex items-center justify-between gap-2 flex-wrap">
      <span v-if="subtitle" class="text-xs text-[var(--color-text-muted)]">
        {{ subtitle }}
      </span>
      <span
        v-if="badgeText"
        class="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold"
        :class="badgeClasses"
      >
        {{ badgeText }}
      </span>
    </div>
  </component>
</template>
