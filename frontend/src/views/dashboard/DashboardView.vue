<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Plus } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';
import { useDashboard } from '@/composables/useDashboard';
import { buildNeedsAttentionItems, computeMonthDelta } from '@/utils/dashboardHelpers';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import ErrorState from '@/components/base/ErrorState.vue';
import StatCard from '@/components/domain/StatCard.vue';
import SterilizationChart from '@/components/domain/SterilizationChart.vue';
import AreaBreakdown from '@/components/domain/AreaBreakdown.vue';
import NeedsAttentionList from '@/components/domain/NeedsAttentionList.vue';
import RecentActivityList from '@/components/domain/RecentActivityList.vue';

const { t } = useI18n();
const authStore = useAuthStore();
const {
  isAdmin,
  statsQuery,
  dueQuery,
  auditQuery,
  isLoading,
  isError,
  errorMessage,
  refetchAll,
} = useDashboard();

const stats = computed(() => statsQuery.data.value || null);
const dueData = computed(() => dueQuery.data.value || null);
const auditItems = computed(() => auditQuery.data.value?.items || []);

const sterilizedSubtitle = computed(() => {
  if (!stats.value) return '';
  const { diff, percent } = computeMonthDelta(
    stats.value.sterilized_this_month,
    stats.value.sterilized_last_month,
  );
  const sign = diff > 0 ? '+' : '';
  if (percent === null) {
    return t('dashboard.vsLastMonthNoPct', { sign, diff });
  }
  return t('dashboard.vsLastMonth', { sign, diff, percent });
});

const recoveryAttentionCount = computed(
  () => stats.value?.recovery_attention?.length || 0,
);

const totalVaxDue = computed(() => {
  const overdue = stats.value?.vaccinations_due?.overdue || 0;
  const upcoming = stats.value?.vaccinations_due?.upcoming_30_days || 0;
  return overdue + upcoming;
});

const overdueCount = computed(() => stats.value?.vaccinations_due?.overdue || 0);

const needsAttentionItems = computed(() =>
  buildNeedsAttentionItems(dueData.value?.overdue, stats.value?.recovery_attention),
);
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="min-w-0 space-y-1.5">
        <h2 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)] truncate">
          {{ t('dashboard.greeting', { name: authStore.user?.name || '' }) }}
        </h2>
        <p class="m-0 text-base sm:text-lg text-[var(--color-text-muted)]">
          {{ t('dashboard.subtitle') }}
        </p>
      </div>

      <RouterLink
        to="/dogs/new"
        class="inline-flex items-center justify-center gap-2.5 min-h-[54px] px-6 rounded-xl bg-[var(--color-primary)] text-white text-base font-semibold hover:bg-[var(--color-primary-hover)] transition-colors shrink-0"
      >
        <Plus class="w-5 h-5" aria-hidden="true" />
        <span>{{ t('nav.addDog') }}</span>
      </RouterLink>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" data-testid="dashboard-loading" class="space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AppSkeleton height="108px" />
        <AppSkeleton height="108px" />
        <AppSkeleton height="108px" />
        <AppSkeleton height="108px" />
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AppSkeleton height="280px" />
        <AppSkeleton height="280px" />
      </div>
    </div>

    <!-- Error -->
    <ErrorState
      v-else-if="isError"
      data-testid="dashboard-error"
      :message="errorMessage"
      :loading="statsQuery.isFetching.value || dueQuery.isFetching.value"
      @retry="refetchAll"
    />

    <!-- Content -->
    <template v-else-if="stats">
      <section aria-label="Key metrics" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          data-testid="kpi-total-dogs"
          :title="t('dashboard.totalDogs')"
          :value="stats.total_dogs"
          :subtitle="t('dashboard.totalDogsSub')"
          to="/dogs"
          icon="PawPrint"
        />

        <StatCard
          data-testid="kpi-sterilized-month"
          :title="t('dashboard.sterilizedThisMonth')"
          :value="stats.sterilized_this_month"
          :subtitle="sterilizedSubtitle"
          icon="Scissors"
        />

        <StatCard
          data-testid="kpi-in-recovery"
          :title="t('dashboard.inRecovery')"
          :value="stats.by_status?.recovering ?? 0"
          :subtitle="t('dashboard.inRecoverySub')"
          :badge-text="
            recoveryAttentionCount > 0
              ? t('dashboard.recoveryAttentionBadge', { count: recoveryAttentionCount })
              : ''
          "
          badge-tone="warning"
          icon="Activity"
        />

        <StatCard
          data-testid="kpi-vaccinations-due"
          :title="t('dashboard.vaccinationsDue')"
          :value="totalVaxDue"
          :subtitle="t('dashboard.vaccinationsDueSub')"
          :badge-text="
            overdueCount > 0 ? t('dashboard.overdueBadge', { count: overdueCount }) : ''
          "
          badge-tone="danger"
          to="/vaccinations/due"
          icon="Syringe"
        />
      </section>

      <section class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SterilizationChart :items="stats.monthly_sterilizations" />
        <AreaBreakdown :areas="stats.by_area" :total-dogs="stats.total_dogs" />
      </section>

      <section class="grid grid-cols-1 gap-6" :class="isAdmin ? 'lg:grid-cols-2' : ''">
        <NeedsAttentionList :items="needsAttentionItems" />
        <RecentActivityList
          v-if="isAdmin"
          :items="auditItems"
          :loading="auditQuery.isPending.value"
          :error="auditQuery.isError.value"
          @retry="auditQuery.refetch()"
        />
      </section>
    </template>
  </div>
</template>
