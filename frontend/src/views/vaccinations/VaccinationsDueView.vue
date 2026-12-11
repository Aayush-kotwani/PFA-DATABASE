<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Calendar } from 'lucide-vue-next';
import { createVaccination } from '@/api/vaccinations';
import { DUE_DAY_WINDOWS, DUE_TABS, useDueVaccinations } from '@/composables/useDueVaccinations';
import { useUiStore } from '@/stores/ui';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import ErrorState from '@/components/base/ErrorState.vue';
import DueVaccinationTable from '@/components/domain/DueVaccinationTable.vue';
import DueVaccinationCards from '@/components/domain/DueVaccinationCards.vue';
import VaccinationFormDialog from '@/components/domain/dogs/VaccinationFormDialog.vue';

const { t } = useI18n();
const uiStore = useUiStore();

const {
  days,
  activeTab,
  setDays,
  setTab,
  dueQuery,
  asOf,
  overdue,
  upcoming,
  activeItems,
  invalidateAfterRecord,
} = useDueVaccinations();

const tabRefs = ref([]);
const recordDialog = ref({
  open: false,
  targetItem: null,
  initialItem: null,
  saving: false,
  error: '',
});

const dialogTitle = computed(() =>
  recordDialog.value.targetItem
    ? t('vaccinationsDue.recordDoseTitle', { code: recordDialog.value.targetItem.dog_code })
    : t('vaccinationsDue.recordDose'),
);

function onTabKeydown(event, idx) {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  event.preventDefault();
  const next =
    event.key === 'ArrowRight'
      ? (idx + 1) % DUE_TABS.length
      : (idx - 1 + DUE_TABS.length) % DUE_TABS.length;
  setTab(DUE_TABS[next]);
  tabRefs.value[next]?.focus?.();
}

function openRecordDose(item) {
  recordDialog.value = {
    open: true,
    targetItem: item,
    initialItem: {
      vaccine_name: item.vaccine_name,
      date_given: new Date().toISOString().slice(0, 10),
    },
    saving: false,
    error: '',
  };
}

async function handleRecordSubmit(payload) {
  const target = recordDialog.value.targetItem;
  if (!target) return;
  recordDialog.value.saving = true;
  recordDialog.value.error = '';
  try {
    await createVaccination(target.dog_id, payload);
    invalidateAfterRecord(target.dog_id);
    recordDialog.value.open = false;
    uiStore.addToast({
      severity: 'success',
      message: t('vaccinationsDue.recordSuccess', { code: target.dog_code }),
    });
  } catch (err) {
    recordDialog.value.error = err?.message || t('errors.serverErrorDesc');
  } finally {
    recordDialog.value.saving = false;
  }
}
</script>

<template>
  <div class="space-y-6 min-w-0">
    <!-- Header & Lookahead Window -->
    <header class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div class="space-y-2">
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-ink-dark)]">
            {{ t('vaccinationsDue.title') }}
          </h1>
          <span
            v-if="asOf"
            data-testid="due-as-of"
            class="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-2 text-sm sm:text-base font-medium text-[var(--color-text-secondary)] tabular-nums"
          >
            <Calendar class="w-5 h-5" aria-hidden="true" />
            <span>{{ t('vaccinationsDue.asOf', { date: asOf }) }}</span>
          </span>
        </div>
        <p class="m-0 text-base sm:text-lg text-[var(--color-text-muted)]">
          {{ t('vaccinationsDue.subtitle') }}
        </p>
      </div>

      <!-- Segmented Day-Window Controller -->
      <div
        role="group"
        :aria-label="t('vaccinationsDue.windowLabel')"
        class="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1.5"
      >
        <button
          v-for="d in DUE_DAY_WINDOWS"
          :key="d"
          type="button"
          :data-testid="`days-btn-${d}`"
          :aria-pressed="days === d"
          class="min-h-[50px] min-w-[50px] px-5 rounded-xl text-sm sm:text-base font-semibold transition-colors"
          :class="
            days === d
              ? 'bg-[var(--color-primary)] text-white shadow-[var(--shadow-xs)]'
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
          "
          @click="setDays(d)"
        >
          {{ t('vaccinationsDue.daysOption', { days: d }) }}
        </button>
      </div>
    </header>

    <!-- Overdue / Upcoming Tabs -->
    <div
      role="tablist"
      :aria-label="t('vaccinationsDue.title')"
      class="flex items-center gap-2 border-b border-[var(--color-border)] pb-2"
    >
      <button
        v-for="(tabKey, idx) in DUE_TABS"
        :id="`due-tab-${tabKey}`"
        :key="tabKey"
        :ref="(el) => { tabRefs[idx] = el; }"
        role="tab"
        type="button"
        :data-testid="`tab-${tabKey}`"
        :aria-selected="activeTab === tabKey"
        :aria-controls="`due-panel-${tabKey}`"
        :tabindex="activeTab === tabKey ? 0 : -1"
        class="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg text-sm font-semibold transition-colors"
        :class="
          activeTab === tabKey
            ? 'bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)]'
            : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]'
        "
        @click="setTab(tabKey)"
        @keydown="onTabKeydown($event, idx)"
      >
        <span>{{ t(`vaccinationsDue.${tabKey}Tab`) }}</span>
        <span
          :data-testid="`count-${tabKey}`"
          class="inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full text-xs font-bold tabular-nums"
          :class="
            tabKey === 'overdue'
              ? 'bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]'
              : 'bg-[var(--color-warning-bg)] text-[var(--color-warning-text)]'
          "
        >
          {{ tabKey === 'overdue' ? overdue.length : upcoming.length }}
        </span>
      </button>
    </div>

    <!-- Tab Panel -->
    <div
      :id="`due-panel-${activeTab}`"
      role="tabpanel"
      :aria-labelledby="`due-tab-${activeTab}`"
    >
      <div v-if="dueQuery.isPending.value" data-testid="due-loading" class="space-y-3">
        <AppSkeleton height="56px" />
        <AppSkeleton height="240px" />
      </div>

      <ErrorState
        v-else-if="dueQuery.isError.value"
        data-testid="due-error"
        :message="dueQuery.error.value?.message || t('errors.serverErrorDesc')"
        :loading="dueQuery.isFetching.value"
        @retry="dueQuery.refetch()"
      />

      <EmptyState
        v-else-if="activeItems.length === 0"
        data-testid="due-empty"
        :title="activeTab === 'overdue' ? t('vaccinationsDue.emptyOverdueTitle') : t('vaccinationsDue.emptyUpcomingTitle')"
        :description="activeTab === 'overdue' ? t('vaccinationsDue.emptyOverdueDesc') : t('vaccinationsDue.emptyUpcomingDesc', { days })"
      />

      <template v-else>
        <DueVaccinationTable :items="activeItems" @record="openRecordDose" />
        <DueVaccinationCards :items="activeItems" @record="openRecordDose" />
      </template>
    </div>

    <VaccinationFormDialog
      :open="recordDialog.open"
      :initial-item="recordDialog.initialItem"
      :title="dialogTitle"
      :saving="recordDialog.saving"
      :server-error="recordDialog.error"
      @close="recordDialog.open = false"
      @submit="handleRecordSubmit"
    />
  </div>
</template>
