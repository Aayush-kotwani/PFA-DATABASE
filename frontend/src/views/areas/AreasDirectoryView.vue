<script setup>
import { RouterLink } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { LayoutGrid, MapPinned, Search, Settings2, Table2 } from 'lucide-vue-next';
import { AREA_STATUS_FILTERS, useAreas } from '@/composables/useAreas';
import { usePermissions } from '@/composables/usePermissions';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import ErrorState from '@/components/base/ErrorState.vue';
import AreaDirectoryCards from '@/components/domain/AreaDirectoryCards.vue';
import AreaDirectoryTable from '@/components/domain/AreaDirectoryTable.vue';

const { t } = useI18n();
const { canManageAreas } = usePermissions();
const {
  statusFilter,
  search,
  viewMode,
  setStatusFilter,
  setSearch,
  areasQuery,
  filteredItems,
  total,
} = useAreas();
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="space-y-2">
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
            {{ t('areas.title') }}
          </h1>
          <span
            v-if="!areasQuery.isPending.value && !areasQuery.isError.value"
            data-testid="areas-total-pill"
            class="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-2 text-sm sm:text-base font-semibold text-[var(--color-text-secondary)] tabular-nums"
          >
            <MapPinned class="w-5 h-5" aria-hidden="true" />
            <span>{{ t('areas.totalCount', { count: total }) }}</span>
          </span>
        </div>
        <p class="m-0 text-base sm:text-lg text-[var(--color-text-muted)]">
          {{ t('areas.subtitle') }}
        </p>
      </div>

      <RouterLink
        v-if="canManageAreas"
        to="/admin/areas"
        data-testid="manage-areas-btn"
        class="inline-flex items-center justify-center gap-2.5 min-h-[54px] px-6 rounded-xl bg-[var(--color-primary)] text-base font-semibold text-white shadow-[var(--shadow-xs)] hover:bg-[var(--color-primary-hover)] transition-colors shrink-0"
      >
        <Settings2 class="w-5 h-5" aria-hidden="true" />
        <span>{{ t('areas.manageAreas') }}</span>
      </RouterLink>
    </header>

    <!-- Search, Status Filter, and Cards/Table Toggle -->
    <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div class="relative flex-1 max-w-xl">
        <label for="areas-search-input" class="sr-only">{{ t('areas.searchLabel') }}</label>
        <Search
          class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]"
          aria-hidden="true"
        />
        <input
          id="areas-search-input"
          data-testid="areas-search-input"
          type="search"
          :value="search"
          :placeholder="t('areas.searchPlaceholder')"
          class="w-full min-h-[54px] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] pl-12 pr-4 text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          @input="setSearch($event.target.value)"
        />
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div
          role="group"
          :aria-label="t('areas.statusFilterLabel')"
          class="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1.5"
        >
          <button
            v-for="key in AREA_STATUS_FILTERS"
            :key="key"
            type="button"
            :data-testid="`area-filter-${key}`"
            :aria-pressed="statusFilter === key"
            class="min-h-[50px] min-w-[50px] px-5 rounded-xl text-sm sm:text-base font-semibold transition-colors"
            :class="
              statusFilter === key
                ? 'bg-[var(--color-primary)] text-white shadow-[var(--shadow-xs)]'
                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
            "
            @click="setStatusFilter(key)"
          >
            {{
              key === 'all'
                ? t('areas.filterAll')
                : key === 'active'
                  ? t('areas.filterActive')
                  : t('areas.filterInactive')
            }}
          </button>
        </div>

        <div
          role="group"
          :aria-label="t('areas.viewToggleLabel')"
          class="hidden md:inline-flex items-center gap-1.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1.5"
        >
          <button
            type="button"
            data-testid="view-cards-btn"
            :aria-pressed="viewMode === 'cards'"
            class="inline-flex items-center gap-2 min-h-[50px] px-5 rounded-xl text-sm sm:text-base font-semibold transition-colors"
            :class="
              viewMode === 'cards'
                ? 'bg-[var(--color-surface)] text-[var(--color-text-primary)] shadow-[var(--shadow-xs)]'
                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
            "
            @click="viewMode = 'cards'"
          >
            <LayoutGrid class="w-5 h-5" aria-hidden="true" />
            <span>{{ t('areas.viewCards') }}</span>
          </button>
          <button
            type="button"
            data-testid="view-table-btn"
            :aria-pressed="viewMode === 'table'"
            class="inline-flex items-center gap-2 min-h-[50px] px-5 rounded-xl text-sm sm:text-base font-semibold transition-colors"
            :class="
              viewMode === 'table'
                ? 'bg-[var(--color-surface)] text-[var(--color-text-primary)] shadow-[var(--shadow-xs)]'
                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
            "
            @click="viewMode = 'table'"
          >
            <Table2 class="w-5 h-5" aria-hidden="true" />
            <span>{{ t('areas.viewTable') }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Content States -->
    <div v-if="areasQuery.isPending.value" data-testid="areas-loading" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      <AppSkeleton v-for="n in 6" :key="n" height="168px" />
    </div>

    <ErrorState
      v-else-if="areasQuery.isError.value"
      data-testid="areas-error"
      :message="areasQuery.error.value?.message || t('errors.serverErrorDesc')"
      :loading="areasQuery.isFetching.value"
      @retry="areasQuery.refetch()"
    />

    <EmptyState
      v-else-if="filteredItems.length === 0"
      data-testid="areas-empty"
      :title="t('areas.emptyTitle')"
      :description="search.trim() || statusFilter !== 'all' ? t('areas.emptyFilteredDesc') : t('areas.emptyDesc')"
    />

    <template v-else>
      <AreaDirectoryCards v-if="viewMode === 'cards'" :items="filteredItems" />
      <AreaDirectoryTable v-else :items="filteredItems" />
    </template>
  </div>
</template>
