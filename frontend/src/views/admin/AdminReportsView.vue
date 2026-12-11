<script setup>
import { computed, onUnmounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useQuery } from '@tanstack/vue-query';
import { Database, Download, FileSpreadsheet, FileText, ShieldAlert, ShieldCheck } from 'lucide-vue-next';
import { downloadAnalyticsExport, downloadExcelExport, triggerBlobDownload } from '@/api/exports';
import { getDashboardStats } from '@/api/dashboard';
import { usePermissions } from '@/composables/usePermissions';
import { useUiStore } from '@/stores/ui';
import { ANALYTICS_FORMATS } from '@/utils/constants';
import AppButton from '@/components/base/AppButton.vue';

const { t } = useI18n();
const { canExport } = usePermissions();
const uiStore = useUiStore();

const statsQuery = useQuery({
  queryKey: ['dashboard', 'stats', 'reports'],
  queryFn: getDashboardStats,
  enabled: canExport,
});
const totalDogs = computed(() => statsQuery.data.value?.total_dogs ?? null);

const format = ref('csv');
const includePersonal = ref(false);
const excelLoading = ref(false);
const analyticsLoading = ref(false);
const errorBanner = ref('');
const cooldownSeconds = ref(0);
let cooldownTimer = null;

function clearCooldownTimer() {
  if (cooldownTimer) {
    clearInterval(cooldownTimer);
    cooldownTimer = null;
  }
}

function startCooldown(seconds) {
  clearCooldownTimer();
  cooldownSeconds.value = Math.max(1, Number(seconds) || 60);
  cooldownTimer = setInterval(() => {
    if (cooldownSeconds.value <= 1) {
      cooldownSeconds.value = 0;
      clearCooldownTimer();
    } else {
      cooldownSeconds.value -= 1;
    }
  }, 1000);
}

onUnmounted(clearCooldownTimer);

function handleExportError(err) {
  if (err?.status === 429) {
    startCooldown(err.retryAfter ?? 60);
    errorBanner.value = '';
    return;
  }
  errorBanner.value = err?.message || t('errors.serverErrorDesc');
}

async function onDownloadExcel() {
  if (!canExport.value || excelLoading.value || cooldownSeconds.value > 0) return;
  errorBanner.value = '';
  excelLoading.value = true;
  try {
    const { blob, filename } = await downloadExcelExport();
    triggerBlobDownload(blob, filename);
    uiStore.addToast({
      severity: 'success',
      title: t('adminReports.excelTitle'),
      message: t('adminReports.excelSuccess', { filename }),
    });
  } catch (err) {
    handleExportError(err);
  } finally {
    excelLoading.value = false;
  }
}

async function onDownloadAnalytics() {
  if (!canExport.value || analyticsLoading.value || cooldownSeconds.value > 0) return;
  errorBanner.value = '';
  analyticsLoading.value = true;
  try {
    const { blob, filename } = await downloadAnalyticsExport({
      format: format.value,
      include_personal: includePersonal.value,
    });
    triggerBlobDownload(blob, filename);
    uiStore.addToast({
      severity: 'success',
      title: t('adminReports.analyticsTitle'),
      message: t('adminReports.analyticsSuccess', { filename }),
    });
  } catch (err) {
    handleExportError(err);
  } finally {
    analyticsLoading.value = false;
  }
}
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="space-y-2">
        <h1 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
          {{ t('adminReports.title') }}
        </h1>
        <p class="m-0 text-sm text-[var(--color-text-muted)]">
          {{ t('adminReports.subtitle') }}
        </p>
      </div>

      <span
        v-if="totalDogs !== null"
        data-testid="reports-total-dogs-pill"
        class="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)] tabular-nums shrink-0"
      >
        <Database class="w-3.5 h-3.5" aria-hidden="true" />
        <span>{{ t('adminReports.liveTotalDogs', { count: totalDogs }) }}</span>
      </span>
    </header>

    <p
      v-if="cooldownSeconds > 0"
      data-testid="reports-rate-limit-alert"
      role="alert"
      class="m-0 rounded-xl bg-[var(--color-warning-bg)] px-4 py-3 text-sm font-medium text-[var(--color-warning-text)]"
    >
      {{ t('adminReports.rateLimitWait', { seconds: cooldownSeconds }) }}
    </p>

    <p
      v-else-if="errorBanner"
      data-testid="reports-error-alert"
      role="alert"
      class="m-0 rounded-xl bg-[var(--color-danger-bg)] px-4 py-3 text-sm font-medium text-[var(--color-danger-text)]"
    >
      {{ errorBanner }}
    </p>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <!-- Card 1: Full Database Excel Workbook -->
      <section
        data-testid="excel-export-card"
        class="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)]"
      >
        <div class="space-y-3">
          <div class="flex items-center gap-2.5">
            <span class="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)]">
              <FileSpreadsheet class="w-5 h-5" aria-hidden="true" />
            </span>
            <h2 class="m-0 text-lg font-semibold text-[var(--color-text-primary)]">
              {{ t('adminReports.excelTitle') }}
            </h2>
          </div>

          <p class="m-0 text-sm text-[var(--color-text-secondary)]">
            {{ t('adminReports.excelDesc') }}
          </p>

          <div class="flex items-start gap-2 rounded-xl bg-[var(--color-warning-bg)] px-3 py-2 text-xs font-medium text-[var(--color-warning-text)]">
            <ShieldAlert class="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{{ t('adminReports.excelPiiNotice') }}</span>
          </div>
        </div>

        <AppButton
          data-testid="download-excel-btn"
          :loading="excelLoading"
          :disabled="!canExport || excelLoading || cooldownSeconds > 0"
          @click="onDownloadExcel"
        >
          <Download class="w-4 h-4" aria-hidden="true" />
          <span>{{ excelLoading ? t('adminReports.downloadingExcel') : t('adminReports.downloadExcel') }}</span>
        </AppButton>
      </section>

      <!-- Card 2: Analytics & Research Flat Export -->
      <section
        data-testid="analytics-export-card"
        class="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)]"
      >
        <div class="space-y-3">
          <div class="flex items-center gap-2.5">
            <span class="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)]">
              <FileText class="w-5 h-5" aria-hidden="true" />
            </span>
            <h2 class="m-0 text-lg font-semibold text-[var(--color-text-primary)]">
              {{ t('adminReports.analyticsTitle') }}
            </h2>
          </div>

          <p class="m-0 text-sm text-[var(--color-text-secondary)]">
            {{ t('adminReports.analyticsDesc') }}
          </p>

          <div>
            <label for="analytics-format-select" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
              {{ t('adminReports.formatLabel') }}
            </label>
            <select
              id="analytics-format-select"
              v-model="format"
              data-testid="analytics-format-select"
              class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]"
            >
              <option v-for="fmt in ANALYTICS_FORMATS" :key="fmt" :value="fmt">
                {{ fmt === 'csv' ? t('adminReports.formatCsv') : t('adminReports.formatJson') }}
              </option>
            </select>
          </div>

          <label for="include-personal-toggle" class="inline-flex items-center gap-2.5 min-h-[44px] text-sm font-medium text-[var(--color-text-primary)] cursor-pointer">
            <input
              id="include-personal-toggle"
              v-model="includePersonal"
              data-testid="include-personal-toggle"
              type="checkbox"
              class="h-4 w-4 accent-[var(--color-primary)]"
            />
            <span>{{ t('adminReports.includePersonalLabel') }}</span>
          </label>

          <div
            class="flex items-start gap-2 rounded-xl px-3 py-2 text-xs font-medium"
            :class="includePersonal ? 'bg-[var(--color-warning-bg)] text-[var(--color-warning-text)]' : 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'"
          >
            <ShieldAlert v-if="includePersonal" class="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <ShieldCheck v-else class="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{{ includePersonal ? t('adminReports.personalOnNote') : t('adminReports.personalOffNote') }}</span>
          </div>
        </div>

        <AppButton
          data-testid="download-analytics-btn"
          :loading="analyticsLoading"
          :disabled="!canExport || analyticsLoading || cooldownSeconds > 0"
          @click="onDownloadAnalytics"
        >
          <Download class="w-4 h-4" aria-hidden="true" />
          <span>{{ analyticsLoading ? t('adminReports.downloadingAnalytics') : t('adminReports.downloadAnalytics') }}</span>
        </AppButton>
      </section>
    </div>
  </div>
</template>
