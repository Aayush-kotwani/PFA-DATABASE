<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  daysUntilDue: { type: Number, required: true },
});

const { t } = useI18n();

const pillState = computed(() => {
  const d = props.daysUntilDue;
  if (d < 0) {
    return {
      label: t('vaccinationsDue.daysOverdue', { days: Math.abs(d) }),
      cls: 'bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]',
    };
  }
  if (d === 0) {
    return {
      label: t('vaccinationsDue.dueToday'),
      cls: 'bg-[var(--color-warning-bg)] text-[var(--color-warning-text)]',
    };
  }
  if (d <= 7) {
    return {
      label: t('vaccinationsDue.inDays', { days: d }),
      cls: 'bg-[var(--color-warning-bg)] text-[var(--color-warning-text)]',
    };
  }
  return {
    label: t('vaccinationsDue.inDays', { days: d }),
    cls: 'bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)]',
  };
});
</script>

<template>
  <span
    data-testid="due-status-pill"
    class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums whitespace-nowrap"
    :class="pillState.cls"
  >
    {{ pillState.label }}
  </span>
</template>
