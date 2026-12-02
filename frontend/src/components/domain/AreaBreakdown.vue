<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import AppCard from '@/components/base/AppCard.vue';
import EmptyState from '@/components/base/EmptyState.vue';

const props = defineProps({
  areas: {
    type: Array,
    default: () => [],
  },
  totalDogs: {
    type: Number,
    default: 0,
  },
});

const { t } = useI18n();

const maxCount = computed(() => {
  if (!props.areas.length) return 1;
  return Math.max(1, ...props.areas.map((a) => Number(a.count) || 0));
});

function barWidth(count) {
  const pct = Math.round(((Number(count) || 0) / maxCount.value) * 100);
  return `${Math.max(pct, count > 0 ? 4 : 0)}%`;
}
</script>

<template>
  <AppCard :title="t('dashboard.areaBreakdownTitle')">
    <ul v-if="areas.length > 0" class="space-y-3.5 m-0 p-0 list-none">
      <li v-for="area in areas" :key="area.area_id" class="space-y-1.5">
        <div class="flex items-center justify-between gap-2 text-sm">
          <div class="flex items-center gap-2 min-w-0">
            <span
              class="w-3 h-3 rounded-full shrink-0 border border-[var(--color-dot-outline)]"
              :style="{ backgroundColor: area.color_hex }"
              aria-hidden="true"
            />
            <span class="font-medium text-[var(--color-text-primary)] truncate">
              {{ area.area_name }}
            </span>
          </div>
          <span class="font-mono text-xs font-semibold text-[var(--color-text-secondary)] shrink-0">
            {{ area.count }}
          </span>
        </div>

        <div class="h-2 w-full rounded-full bg-[var(--color-surface-subtle)] overflow-hidden">
          <div
            class="h-full rounded-full transition-[width] duration-300"
            :style="{
              width: barWidth(area.count),
              backgroundColor: area.color_hex,
            }"
          />
        </div>
      </li>
    </ul>

    <EmptyState v-else :title="t('dashboard.areaBreakdownEmpty')" />
  </AppCard>
</template>
