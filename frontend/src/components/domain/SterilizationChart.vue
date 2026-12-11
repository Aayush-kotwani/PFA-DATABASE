<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import AppCard from '@/components/base/AppCard.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import { useUiStore } from '@/stores/ui';

const props = defineProps({
  items: { type: Array, default: () => [] },
});

const { t } = useI18n();
const ui = useUiStore();

const wrapRef = ref(null);
const barRefs = ref([]);
const svgViewBox = ref('0 0 360 180');
const kdeLinePath = ref('');
const kdeAreaPath = ref('');
const kdeLength = ref(0);
const scrubIndex = ref(null);
const scrubPoint = ref({ x: 0, y: 0, label: '', count: 0 });
const chartReady = ref(false);

let resizeObserver = null;
let pointsCache = [];

const hasData = computed(() => props.items.some((item) => Number(item.count || 0) > 0));
const maxCount = computed(() =>
  Math.max(1, ...props.items.map((item) => Number(item.count || 0)))
);

function setBarRef(el, idx) {
  if (el) barRefs.value[idx] = el;
}

function catmullRomPath(pts) {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

function barHeightPercent(count) {
  const value = Number(count || 0);
  if (value <= 0) return 4;
  return Math.max(10, Math.round((value / maxCount.value) * 100));
}

function computeCurve() {
  const wrap = wrapRef.value;
  if (!wrap || !props.items.length || !hasData.value) {
    kdeLinePath.value = '';
    kdeAreaPath.value = '';
    pointsCache = [];
    return;
  }

  const wRect = wrap.getBoundingClientRect();
  const width = wRect.width > 0 ? wRect.width : Math.max(240, props.items.length * 56);
  const height = wRect.height > 0 ? wRect.height : 180;
  svgViewBox.value = `0 0 ${width.toFixed(0)} ${height.toFixed(0)}`;

  const pts = props.items.map((item, idx) => {
    const el = barRefs.value[idx];
    if (el && wRect.width > 0 && wRect.height > 0) {
      const bRect = el.getBoundingClientRect();
      return {
        x: bRect.left - wRect.left + bRect.width / 2,
        y: bRect.top - wRect.top,
        label: item.label,
        count: Number(item.count || 0),
      };
    }
    const step = width / props.items.length;
    const pct = barHeightPercent(item.count) / 100;
    const chartH = Math.max(40, height - 34);
    return {
      x: step * idx + step / 2,
      y: height - 24 - chartH * pct,
      label: item.label,
      count: Number(item.count || 0),
    };
  });

  pointsCache = pts;
  const line = catmullRomPath(pts);
  kdeLinePath.value = line;

  if (line && pts.length >= 2) {
    const baseY = height - 24;
    kdeAreaPath.value = `${line} L ${pts[pts.length - 1].x.toFixed(1)},${baseY.toFixed(1)} L ${pts[0].x.toFixed(1)},${baseY.toFixed(1)} Z`;
    let len = 0;
    for (let i = 1; i < pts.length; i += 1) {
      len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    }
    kdeLength.value = Math.max(400, Math.ceil(len * 1.25));
  } else {
    kdeAreaPath.value = '';
  }
}

function updateScrub(clientX) {
  const wrap = wrapRef.value;
  if (!wrap || !pointsCache.length) return;
  const rect = wrap.getBoundingClientRect();
  const relX = clientX - rect.left;
  let closestIdx = 0;
  let minDist = Infinity;
  pointsCache.forEach((pt, idx) => {
    const dist = Math.abs(pt.x - relX);
    if (dist < minDist) {
      minDist = dist;
      closestIdx = idx;
    }
  });
  scrubIndex.value = closestIdx;
  scrubPoint.value = pointsCache[closestIdx];
}

function onPointerMove(e) {
  updateScrub(e.clientX);
}

function onTouchMove(e) {
  if (e.touches?.[0]) {
    updateScrub(e.touches[0].clientX);
  }
}

function hideScrub() {
  scrubIndex.value = null;
}

async function refreshChart() {
  chartReady.value = false;
  barRefs.value = [];
  await nextTick();
  computeCurve();
  chartReady.value = true;
}

watch(
  () => [props.items, ui.theme, ui.preset],
  () => {
    refreshChart();
  },
  { deep: true }
);

onMounted(() => {
  refreshChart();
  if (typeof ResizeObserver !== 'undefined' && wrapRef.value) {
    resizeObserver = new ResizeObserver(() => {
      computeCurve();
    });
    resizeObserver.observe(wrapRef.value);
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
});
</script>

<template>
  <AppCard :title="t('dashboard.monthlyChartTitle')">
    <div v-if="hasData" class="w-full" data-testid="sterilization-bar-chart">
      <div
        ref="wrapRef"
        :class="['bar-chart-wrap', { 'charts-ready': chartReady }]"
        @mousemove="onPointerMove"
        @mouseleave="hideScrub"
        @touchstart.passive="onTouchMove"
        @touchmove.passive="onTouchMove"
        @touchend="hideScrub"
      >
        <div
          v-if="scrubIndex !== null"
          class="chart-crosshair"
          :style="{ left: `${scrubPoint.x}px` }"
          aria-hidden="true"
        />
        <div
          v-if="scrubIndex !== null"
          class="chart-dot"
          :style="{ left: `${scrubPoint.x}px`, top: `${scrubPoint.y}px` }"
          aria-hidden="true"
        />
        <div
          v-if="scrubIndex !== null"
          data-testid="chart-scrub-tooltip"
          class="chart-tooltip"
          :style="{ left: `${scrubPoint.x}px`, top: `${Math.max(28, scrubPoint.y)}px` }"
        >
          {{ scrubPoint.label }} • {{ scrubPoint.count }}
        </div>

        <svg
          v-if="kdeLinePath"
          data-testid="sterilization-kde-svg"
          class="bar-kde-svg"
          :viewBox="svgViewBox"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            v-if="kdeAreaPath"
            class="bar-kde-area"
            :d="kdeAreaPath"
          />
          <path
            data-testid="sterilization-kde-path"
            class="bar-kde-path"
            :style="{ '--kde-len': kdeLength }"
            :d="kdeLinePath"
          />
        </svg>

        <div class="bar-chart" role="img" :aria-label="t('dashboard.monthlyChartAria')">
          <div
            v-for="(item, idx) in items"
            :key="item.label || idx"
            :class="['bar-col', { 'is-active': scrubIndex === idx }]"
          >
            <span class="bar-val">{{ item.count }}</span>
            <div
              :ref="(el) => setBarRef(el, idx)"
              :class="['bar-rect', { 'is-latest': idx === items.length - 1 }]"
              :style="{
                height: `${barHeightPercent(item.count)}%`,
                '--bar-delay': `${idx * 0.08}s`,
              }"
            />
            <span class="bar-lbl">{{ item.label }}</span>
          </div>
        </div>
      </div>
    </div>
    <EmptyState
      v-else
      icon="bar-chart-2"
      :title="t('dashboard.monthlyChartEmpty')"
      :description="t('dashboard.monthlyChartEmptyDesc')"
    />
  </AppCard>
</template>

<style scoped>
.bar-chart-wrap {
  position: relative;
  height: 220px;
  padding-top: 22px;
  touch-action: pan-y;
}

.bar-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  height: 100%;
}

.bar-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  height: 100%;
  justify-content: flex-end;
}

.bar-val {
  font-size: 12px;
  font-weight: 700;
  color: var(--color-text-secondary);
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.bar-col.is-active .bar-val {
  color: var(--color-primary);
}

.bar-rect {
  width: 100%;
  max-width: 44px;
  border-radius: 8px 8px 0 0;
  background: var(--color-primary-tint);
  border: 1px solid var(--color-border);
  transform-origin: bottom center;
  transform: scaleY(0);
  transition: filter 0.15s ease;
}

.bar-chart-wrap.charts-ready .bar-rect {
  animation: barRise 0.55s cubic-bezier(0.22, 1, 0.36, 1) var(--bar-delay, 0s) forwards;
}

.bar-rect.is-latest {
  background: var(--color-primary);
  border-color: var(--color-primary);
}

.bar-col.is-active .bar-rect {
  filter: brightness(0.95);
}

@keyframes barRise {
  from {
    transform: scaleY(0);
  }
  to {
    transform: scaleY(1);
  }
}

.bar-lbl {
  font-size: 12px;
  font-weight: 500;
  color: var(--color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.bar-kde-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
  overflow: visible;
}

.bar-kde-area {
  fill: var(--color-primary);
  opacity: 0;
  transition: opacity 0.5s ease 0.45s;
}

.bar-chart-wrap.charts-ready .bar-kde-area {
  opacity: 0.08;
}

.bar-kde-path {
  fill: none;
  stroke: var(--color-primary);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: var(--kde-len, 600);
  stroke-dashoffset: var(--kde-len, 600);
}

.bar-chart-wrap.charts-ready .bar-kde-path {
  animation: drawKde 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.28s forwards;
}

@keyframes drawKde {
  to {
    stroke-dashoffset: 0;
  }
}

.chart-crosshair {
  position: absolute;
  top: 0;
  bottom: 24px;
  width: 1.5px;
  background: var(--color-primary);
  opacity: 0.35;
  pointer-events: none;
  z-index: 3;
}

.chart-dot {
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-primary);
  border: 2px solid var(--color-surface);
  box-shadow: var(--shadow-sm);
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 4;
}

.chart-tooltip {
  position: absolute;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text-primary);
  font-size: 12px;
  font-weight: 700;
  padding: 5px 10px;
  border-radius: 8px;
  box-shadow: var(--shadow-md);
  white-space: nowrap;
  pointer-events: none;
  z-index: 5;
  transform: translate(-50%, calc(-100% - 10px));
}

@media (prefers-reduced-motion: reduce) {
  .bar-rect,
  .bar-chart-wrap.charts-ready .bar-rect {
    animation: none;
    transform: scaleY(1);
  }
  .bar-kde-path,
  .bar-chart-wrap.charts-ready .bar-kde-path {
    animation: none;
    stroke-dasharray: none;
    stroke-dashoffset: 0;
  }
  .bar-kde-area,
  .bar-chart-wrap.charts-ready .bar-kde-area {
    transition: none;
    opacity: 0.08;
  }
}
</style>
