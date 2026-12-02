<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Bar } from 'vue-chartjs';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
} from 'chart.js';
import AppCard from '@/components/base/AppCard.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import { useUiStore } from '@/stores/ui';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
});

const { t } = useI18n();
const uiStore = useUiStore();

const hasData = computed(
  () => Array.isArray(props.items) && props.items.some((item) => Number(item.count) > 0),
);

function readCssVar(name, fallback) {
  if (typeof window === 'undefined' || typeof getComputedStyle !== 'function') return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

const chartData = computed(() => {
  // Touch theme/preset so colors recompute when theme or preset changes
  void uiStore.theme;
  void uiStore.preset;

  const primary = readCssVar('--color-primary', '#124E3F');
  return {
    labels: props.items.map((item) => item.label),
    datasets: [
      {
        label: t('dashboard.sterilizedThisMonth'),
        data: props.items.map((item) => Number(item.count) || 0),
        backgroundColor: primary,
        borderRadius: 6,
        maxBarThickness: 36,
      },
    ],
  };
});

const chartOptions = computed(() => {
  void uiStore.theme;
  const textMuted = readCssVar('--color-text-muted', '#475569');
  const gridColor = readCssVar('--color-border-subtle', '#F1F5F9');
  const reducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: reducedMotion ? false : { duration: 300 },
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: textMuted },
      },
      y: {
        beginAtZero: true,
        ticks: { precision: 0, color: textMuted },
        grid: { color: gridColor },
      },
    },
  };
});
</script>

<template>
  <AppCard :title="t('dashboard.monthlyChartTitle')">
    <div v-if="hasData" class="h-60 w-full" role="img" :aria-label="t('dashboard.monthlyChartAria')">
      <Bar :data="chartData" :options="chartOptions" />
    </div>
    <EmptyState
      v-else
      :title="t('dashboard.monthlyChartEmpty')"
      :description="t('dashboard.monthlyChartEmptyDesc')"
    />
  </AppCard>
</template>
